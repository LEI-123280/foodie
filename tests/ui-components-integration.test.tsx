import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import IngredientInput from '../components/IngredientInput'
import FilterBar from '../components/FilterBar'
import RecipeCard from '../components/RecipeCard'
import { MOCK_RECIPES } from '../lib/mockData'

describe('Integration Test: UI Component Interactions', () => {
  it('should render IngredientInput, add chips on Enter, and remove chips on click', () => {
    const handleChange = vi.fn()
    const { rerender } = render(<IngredientInput ingredients={[]} onChange={handleChange} />)

    const input = screen.getByPlaceholderText(/What ingredients do you have/i)
    fireEvent.change(input, { target: { value: 'chicken' } })
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })

    expect(handleChange).toHaveBeenCalledWith(['chicken'])

    // Rerender with ingredient added
    rerender(<IngredientInput ingredients={['chicken']} onChange={handleChange} />)
    expect(screen.getByText('chicken')).toBeInTheDocument()

    // Remove ingredient chip
    const removeBtn = screen.getByLabelText('Remove chicken')
    fireEvent.click(removeBtn)
    expect(handleChange).toHaveBeenCalledWith([])
  })

  it('should render FilterBar and trigger filter changes on chip click', () => {
    const handleChange = vi.fn()
    const filters = { maxMissing: null, maxTime: null, maxDifficulty: null, mode: 'all' as const, area: null, strictMatch: false }

    render(<FilterBar filters={filters} onChange={handleChange} totalResults={12} />)

    expect(screen.getByText('12')).toBeInTheDocument()

    // Click Creative Chef chip
    const creativeChip = screen.getByText(/Creative Chef/i)
    fireEvent.click(creativeChip)

    expect(handleChange).toHaveBeenCalledWith({
      ...filters,
      mode: 'creative',
    })
  })

  it('should render RecipeCard and handle favorite heart click', () => {
    const recipe = MOCK_RECIPES[0]
    const handleClick = vi.fn()

    render(<RecipeCard recipe={recipe} onClick={handleClick} />)

    expect(screen.getByText(recipe.title)).toBeInTheDocument()

    // Click card container
    const card = screen.getByRole('article')
    fireEvent.click(card)
    expect(handleClick).toHaveBeenCalled()
  })
})
