
package in.sp.main.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import in.sp.main.dto.InventoryRequest;
import in.sp.main.entities.Inventory;
import in.sp.main.services.InventoryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;

@Validated
@RestController
@RequestMapping("/admin/inventory")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @PostMapping
    public ResponseEntity<Inventory> addInventory(@Valid @RequestBody InventoryRequest request) {
    	
        return ResponseEntity
        					.status(HttpStatus.CREATED)
        					.body(inventoryService.addInventory(request));
    }

    @GetMapping
    public ResponseEntity<List<Inventory>> getAllInventory() {
    	
        return ResponseEntity
        					.ok(inventoryService.getAllInventory());
    }

    @PutMapping("/{productId}")
    public ResponseEntity<Inventory> updateQuantity(
            @PathVariable Long productId,
            @RequestParam @Min(value = 0, message = "Quantity cannot be negative") Integer quantity) {
    	
        return ResponseEntity
        					.ok(inventoryService.updateQuantity(productId, quantity));
    }
}
