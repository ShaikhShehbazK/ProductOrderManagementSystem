package in.sp.main.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import in.sp.main.repositories.CartRepository;
import in.sp.main.entities.Cart;
import in.sp.main.entities.CartItem;
import in.sp.main.entities.Product;
import in.sp.main.entities.User;
import in.sp.main.exceptions.ResourceNotFoundException;
import in.sp.main.repositories.CartItemRepository;
import in.sp.main.repositories.UserRepository;
import in.sp.main.repositories.ProductRepository;

@Service
public class CartServiceImpl implements CartService {

	@Autowired
	private CartRepository cartRepository;

	@Autowired
	private CartItemRepository cartItemRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private ProductRepository productRepository;

	@Override
	public String addToCart(String email, Long productId, Integer quantity) {

		if (quantity == null || quantity < 1) {
			throw new IllegalArgumentException("Quantity must be at least 1");
		}

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		Product product = productRepository.findById(productId)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		if (!product.isEnabled()) {
			throw new IllegalArgumentException("Product is not available");
		}

		Cart cart = cartRepository.findByUserId(user.getId()).orElseGet(() -> {
			Cart newCart = new Cart();
			newCart.setUser(user);
			return cartRepository.save(newCart);
		});

		CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId).orElseGet(() -> {
			CartItem newItem = new CartItem();
			newItem.setCart(cart);
			newItem.setProduct(product);
			newItem.setQuantity(0);
			return newItem;
		});

		cartItem.setQuantity(cartItem.getQuantity() + quantity);

		cartItemRepository.save(cartItem);

		return "Product added to cart successfully";
	}

	@Override
	public Cart getMyCart(String email) {

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		return cartRepository.findByUserId(user.getId())
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
	}

	@Override
	public String updateCartItem(String email, Long productId, Integer quantity) {

		if (quantity == null || quantity < 1) {
			throw new IllegalArgumentException("Quantity must be at least 1");
		}

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		Cart cart = cartRepository.findByUserId(user.getId())
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

		CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found in cart"));

		cartItem.setQuantity(quantity);

		cartItemRepository.save(cartItem);

		return "Cart quantity updated successfully";
	}

	@Override
	public String removeCartItem(String email, Long productId) {

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		Cart cart = cartRepository.findByUserId(user.getId())
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

		CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found in cart"));

		cartItemRepository.delete(cartItem);

		return "Product removed from cart successfully";
	}

}
