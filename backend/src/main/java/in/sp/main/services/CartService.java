
package in.sp.main.services;

import in.sp.main.entities.Cart;

public interface CartService {

    String addToCart(String email, Long productId, Integer quantity);

    Cart getMyCart(String email);

    String updateCartItem(String email, Long productId, Integer quantity);

    String removeCartItem(String email, Long productId);
}
