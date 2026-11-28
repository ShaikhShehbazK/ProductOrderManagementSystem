package in.sp.main.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import in.sp.main.dto.ProductRequest;
import in.sp.main.entities.Category;
import in.sp.main.entities.Product;
import in.sp.main.exceptions.ProductAlreadyExistsException;
import in.sp.main.exceptions.ResourceNotFoundException;
import in.sp.main.repositories.CategoryRepository;
import in.sp.main.repositories.ProductRepository;

@Service
public class ProductServiceImpl implements ProductService {

	@Autowired
	private ProductRepository productRepository;

	@Autowired
	private CategoryRepository categoryRepository;

	@Override
	public Product addProduct(ProductRequest request) {

		if (productRepository.existsByName(request.getName())) {
			throw new ProductAlreadyExistsException("Product already exists");
		}

		Category category = categoryRepository.findById(request.getCategoryId())
				.orElseThrow(() -> new ResourceNotFoundException("Category not found"));

		Product product = new Product();
		product.setName(request.getName());
		product.setDescription(request.getDescription());
		product.setPrice(request.getPrice());
		product.setCategory(category);
		product.setEnabled(true);

		return productRepository.save(product);
	}

	@Override
	public List<Product> getAllProducts() {
		return productRepository.findAll();
	}

	@Override
	public Product updateProduct(Long id, ProductRequest request) {

		Product product = productRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		if (!product.getName().equalsIgnoreCase(request.getName())
				&& productRepository.existsByName(request.getName())) {
			throw new ProductAlreadyExistsException("Product already exists");
		}

		Category category = categoryRepository.findById(request.getCategoryId())
				.orElseThrow(() -> new ResourceNotFoundException("Category not found"));

		product.setName(request.getName());
		product.setDescription(request.getDescription());
		product.setPrice(request.getPrice());
		product.setCategory(category);

		return productRepository.save(product);
	}

	@Override
	public String deleteProduct(Long id) {

		Product product = productRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		productRepository.delete(product);

		return "Product deleted successfully";
	}

	@Override
	public Product updateProductStatus(Long id, boolean enabled) {

		Product product = productRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		product.setEnabled(enabled);

		return productRepository.save(product);
	}
	
	
	@Override
	public List<Product> getAvailableProducts() {
	    return productRepository.findByEnabledTrue();
	}

	@Override
	public List<Product> getProductsByCategory(Long categoryId) {
	    return productRepository.findByEnabledTrueAndCategoryId(categoryId);
	}
}
