
package in.sp.main.services;

import java.util.List;
import in.sp.main.entities.Order;

public interface OrderService {

    Order placeOrder(String email, Long addressId);

    List<Order> getMyOrders(String email);
    
    List<Order> getAllOrders();
    
}
