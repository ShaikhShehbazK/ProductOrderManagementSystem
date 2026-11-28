package in.sp.main.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import in.sp.main.dto.InventoryRequest;
import in.sp.main.entities.Inventory;
import in.sp.main.entities.Product;
import in.sp.main.exceptions.InventoryAlreadyExistsException;
import in.sp.main.exceptions.ResourceNotFoundException;
import in.sp.main.repositories.InventoryRepository;
import in.sp.main.repositories.ProductRepository;

@Service
public class InventoryServiceImpl implements InventoryService {

	@Autowired
	private InventoryRepository inventoryRepository;

	@Autowired
	private ProductRepository productRepository;

	@Override
	public Inventory addInventory(InventoryRequest request) {

		Product product = productRepository.findById(request.getProductId())
				.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		if (inventoryRepository.existsByProductId(request.getProductId())) {
			throw new InventoryAlreadyExistsException("Inventory already exists for this product");
		}

		Inventory inventory = new Inventory();
		inventory.setProduct(product);
		inventory.setQuantity(request.getQuantity());

		return inventoryRepository.save(inventory);
	}

	@Override
	public List<Inventory> getAllInventory() {
		return inventoryRepository.findAll();
	}

	@Override
	public Inventory updateQuantity(Long productId, Integer quantity) {

		Inventory inventory = inventoryRepository.findByProductId(productId)
				.orElseThrow(() -> new ResourceNotFoundException("Inventory not found for this product"));

		inventory.setQuantity(quantity);

		return inventoryRepository.save(inventory);
	}

}
