
package in.sp.main.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import in.sp.main.entities.Order;
import in.sp.main.services.OrderService;

@RestController
@RequestMapping("/user/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/{addressId}")
    public ResponseEntity<Order> placeOrder(
            Authentication authentication,
            @PathVariable Long addressId) {

        String email = authentication.getName();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeOrder(email, addressId));
    }

    @GetMapping
    public ResponseEntity<List<Order>> getMyOrders(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(orderService.getMyOrders(email));
    }
}
