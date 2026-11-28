
package in.sp.main.services;

import java.util.List;

import in.sp.main.dto.ProductRequest;
import in.sp.main.entities.Product;

public interface ProductService {

    Product addProduct(ProductRequest request);

    List<Product> getAllProducts();

    Product updateProduct(Long id, ProductRequest request);

    String deleteProduct(Long id);

    Product updateProductStatus(Long id, boolean enabled);
    
    List<Product> getAvailableProducts();

    List<Product> getProductsByCategory(Long categoryId);
}
