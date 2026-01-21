'use client'
import { useState, useEffect } from 'react'
import { productAPI } from '@/lib/api'

import ProductCard from '@/components/ProductCard'

export default function CategoryPage({ params }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryName, setCategoryName] = useState('')

  // Filter states
  const [filters, setFilters] = useState({
    min_price: 0,
    max_price: 10000,
    price_range: [0, 10000],
    brands: [],
    selected_brands: []
  })

  // Debounce price update
  const [tempPriceRange, setTempPriceRange] = useState([0, 10000])

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        setLoading(true)
        const queryParams = {
          category: params.slug,
          per_page: 12
        }

        // Add filters if they exist
        if (filters.selected_brands.length > 0) {
          queryParams.brand = filters.selected_brands.join(',')
        }

        if (filters.price_range[0] > 0) queryParams.min_price = filters.price_range[0]
        if (filters.price_range[1] < filters.max_price) queryParams.max_price = filters.price_range[1]

        const response = await productAPI.getAll(queryParams)

        setProducts(response.data.data.data || [])

        // Update meta info (only if not filtering deeply, or smart update)
        // Ideally backend returns available brands even during filtering
        if (response.data.meta) {
          if (response.data.meta.brands && filters.selected_brands.length === 0) {
            setFilters(prev => ({ ...prev, brands: response.data.meta.brands }))
          }
          if (response.data.meta.min_price !== undefined) {
            // Only set initial min/max once or if significantly different? 
            // Actually we want the absolute min/max of the CATEGORY, which backend now sends.
            setFilters(prev => ({
              ...prev,
              min_price: response.data.meta.min_price,
              max_price: response.data.meta.max_price,
              // Only update range if it's the first load or outside new bounds
              price_range: prev.price_range[1] === 10000 ? [response.data.meta.min_price, response.data.meta.max_price] : prev.price_range
            }))
            if (tempPriceRange[1] === 10000) {
              setTempPriceRange([response.data.meta.min_price, response.data.meta.max_price])
            }
          }
        }

        if (response.data.data.data && response.data.data.data.length > 0) {
          setCategoryName(response.data.data.data[0].category?.name || params.slug)
        } else {
          setCategoryName(params.slug.charAt(0).toUpperCase() + params.slug.slice(1))
        }
      } catch (error) {
        console.error('Error fetching category products:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCategoryProducts()
  }, [params.slug, filters.selected_brands, filters.price_range]) // Re-run when filters change

  const handleBrandChange = (brand) => {
    setFilters(prev => {
      const newBrands = prev.selected_brands.includes(brand)
        ? prev.selected_brands.filter(b => b !== brand)
        : [...prev.selected_brands, brand]
      return { ...prev, selected_brands: newBrands }
    })
  }

  const handlePriceChange = (e, index) => {
    const val = parseInt(e.target.value) || 0
    setTempPriceRange(prev => {
      const newRange = [...prev]
      newRange[index] = val
      return newRange
    })
  }

  const applyPriceFilter = () => {
    setFilters(prev => ({ ...prev, price_range: tempPriceRange }))
  }

  return (
    <div className="min-h-screen bg-gray-50">


      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">{categoryName}</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="w-full lg:w-64 flex-shrink-0 space-y-8">
            {/* Price Filter */}
            <div className="bg-white p-6 rounded shadow-sm border border-gray-100">
              <h3 className="font-bold mb-4">Price</h3>
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="number"
                  value={tempPriceRange[0]}
                  onChange={(e) => handlePriceChange(e, 0)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
                <span>to</span>
                <input
                  type="number"
                  value={tempPriceRange[1]}
                  onChange={(e) => handlePriceChange(e, 1)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <button
                onClick={applyPriceFilter}
                className="w-full bg-primary text-white py-2 rounded text-sm font-bold hover:bg-primary/90"
              >
                Apply
              </button>
            </div>

            {/* Brand Filter */}
            <div className="bg-white p-6 rounded shadow-sm border border-gray-100">
              <h3 className="font-bold mb-4">Brands</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {filters.brands.length === 0 ? (
                  <div className="text-gray-400 text-sm">No brands found</div>
                ) : (
                  filters.brands.map(brand => (
                    <label key={brand} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.selected_brands.includes(brand)}
                        onChange={() => handleBrandChange(brand)}
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm text-gray-700">{brand}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="text-center py-12">Loading...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No products found in this category</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  )
}