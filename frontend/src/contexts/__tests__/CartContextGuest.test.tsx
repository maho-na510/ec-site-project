import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { CartProvider, useCart } from '../CartContext'
import { cartService } from '../../services/cartService'

jest.mock('../../services/cartService', () => ({
  cartService: { getCart: jest.fn(), addItem: jest.fn() },
}))

// AuthContext をモック（未ログイン）
jest.mock('../AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false, isAdmin: false, isLoading: false }),
}))

const AddButton = () => {
  const { addToCart } = useCart()
  return <button onClick={() => addToCart(1, 1).catch(() => {})}>カートに追加</button>
}

const LoginPage = () => <p>戻り先: {useLocation().state?.from?.pathname}</p>

describe('未ログインでのカート追加', () => {
  beforeEach(() => {
    render(
      <MemoryRouter initialEntries={['/products']}>
        <CartProvider>
          <Routes>
            <Route path="/products" element={<AddButton />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    )
    fireEvent.click(screen.getByText('カートに追加'))
  })

  it('ダイアログを表示し、APIは呼び出さない', async () => {
    expect(await screen.findByText('ログインしてください')).toBeInTheDocument()
    expect(cartService.addItem).not.toHaveBeenCalled()
  })

  it('「閉じる」でダイアログが消える', async () => {
    fireEvent.click(await screen.findByText('閉じる'))
    expect(screen.queryByText('ログインしてください')).not.toBeInTheDocument()
  })

  it('「ログインする」で元のページを渡してログイン画面へ移動する', async () => {
    fireEvent.click(await screen.findByText('ログインする'))
    expect(screen.getByText('戻り先: /products')).toBeInTheDocument()
  })
})
