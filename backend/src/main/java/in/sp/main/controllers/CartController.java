
package in.sp.main.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import in.sp.main.entities.Cart;
import in.sp.main.services.CartService;

@RestController
@RequestMapping("/user/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @PostMapping("/{productId}")
    public ResponseEntity<String> addToCart(
            Authentication authentication,
            @PathVariable Long productId,
            @RequestParam Integer quantity) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                cartService.addToCart(email, productId, quantity));
    }

    @GetMapping
    public ResponseEntity<Cart> getMyCart(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(cartService.getMyCart(email));
    }

    @PutMapping("/{productId}")
    public ResponseEntity<String> updateCartItem(
            Authentication authentication,
            @PathVariable Long productId,
            @RequestParam Integer quantity) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                cartService.updateCartItem(email, productId, quantity));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<String> removeCartItem(Authentication authentication,
            @PathVariable Long productId) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                cartService.removeCartItem(email, productId));
    }
}
