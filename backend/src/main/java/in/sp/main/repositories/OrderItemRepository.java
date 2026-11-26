
package in.sp.main.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import in.sp.main.entities.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
	
    List<OrderItem> findByOrderId(Long orderId);
    
}
