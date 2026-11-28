
package in.sp.main.services;

import java.util.List;

import in.sp.main.dto.InventoryRequest;
import in.sp.main.entities.Inventory;

public interface InventoryService {

    Inventory addInventory(InventoryRequest request);

    List<Inventory> getAllInventory();

    Inventory updateQuantity(Long productId, Integer quantity);

}
