package in.sp.main.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import in.sp.main.entities.Address;
import in.sp.main.entities.Cart;
import in.sp.main.entities.CartItem;
import in.sp.main.entities.Inventory;
import in.sp.main.entities.Order;
import in.sp.main.entities.OrderItem;
import in.sp.main.entities.User;
import in.sp.main.exceptions.ResourceNotFoundException;
import in.sp.main.repositories.OrderRepository;
import in.sp.main.repositories.OrderItemRepository;
import in.sp.main.repositories.UserRepository;
import in.sp.main.repositories.AddressRepository;
import in.sp.main.repositories.CartItemRepository;
import in.sp.main.repositories.CartRepository;
import in.sp.main.repositories.InventoryRepository;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderServiceImpl implements OrderService {

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private AddressRepository addressRepository;

	@Autowired
	private CartRepository cartRepository;

	@Autowired
	private InventoryRepository inventoryRepository;

	@Override
	@Transactional
	public Order placeOrder(String email, Long addressId) {

		// find user , address, cart
		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		Address address = addressRepository.findById(addressId)
				.orElseThrow(() -> new ResourceNotFoundException("Address not found"));

		if (!address.getUser().getId().equals(user.getId())) {
			throw new IllegalArgumentException("Address does not belong to this user");
		}

		Cart cart = cartRepository.findByUserId(user.getId())
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

		// check whether cart is empty
		List<CartItem> cartItems = cart.getItems();

		if (cartItems == null || cartItems.isEmpty()) {
			throw new IllegalArgumentException("Cart is empty");
		}

		// checking stock
		for (CartItem item : cartItems) {

			Inventory inventory = inventoryRepository.findByProductId(item.getProduct().getId())
					.orElseThrow(() -> new ResourceNotFoundException(
							"Inventory not found for product: " + item.getProduct().getName()));

			if (inventory.getQuantity() < item.getQuantity()) {
				throw new IllegalArgumentException("Insufficient stock for product: " + item.getProduct().getName());
			}
		}

		// place order

		Order order = new Order();

		order.setOrderDate(LocalDateTime.now());
		order.setStatus("PLACED");
		order.setUser(user);
		order.setAddress(address);

		List<OrderItem> orderItems = new ArrayList<>();

		double totalAmount = 0.0;

		for (CartItem item : cartItems) {

			OrderItem orderItem = new OrderItem();

			orderItem.setProduct(item.getProduct());
			orderItem.setProductName(item.getProduct().getName());
			orderItem.setQuantity(item.getQuantity());
			orderItem.setUnitPrice(item.getProduct().getPrice());
			orderItem.setOrder(order);

			orderItems.add(orderItem);

			totalAmount += item.getProduct().getPrice() * item.getQuantity();
		}

		order.setItems(orderItems);
		order.setTotalAmount(totalAmount);

		Order savedOrder = orderRepository.save(order);

		// deduct inventory

		for (CartItem item : cartItems) {

			Inventory inventory = inventoryRepository.findByProductId(item.getProduct().getId())
					.orElseThrow(() -> new ResourceNotFoundException("Inventory not found"));

			inventory.setQuantity(inventory.getQuantity() - item.getQuantity());

			inventoryRepository.save(inventory);
		}

		// clear cart
//		cartItemRepository.deleteAll(cartItems);
		
//		cartItemRepository.deleteAllInBatch(cartItems);
		
		cart.getItems().clear();
		cartRepository.save(cart);
		
		return savedOrder;
	}

	@Override
	public List<Order> getMyOrders(String email) {

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		return orderRepository.findByUserId(user.getId());
	}

	@Override
	public List<Order> getAllOrders() {
	    return orderRepository.findAll();
	}
}
