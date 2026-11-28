
package in.sp.main.services;

import java.util.List;

import in.sp.main.dto.CategoryRequest;
import in.sp.main.entities.Category;

public interface CategoryService {

    Category addCategory(CategoryRequest request);

    List<Category> getAllCategories();

    Category updateCategory(Long id, CategoryRequest request);

    String deleteCategory(Long id);
}
