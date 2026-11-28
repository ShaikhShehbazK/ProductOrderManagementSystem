package in.sp.main.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import in.sp.main.dto.CategoryRequest;
import in.sp.main.entities.Category;
import in.sp.main.exceptions.CategoryAlreadyExistsException;
import in.sp.main.exceptions.ResourceNotFoundException;
//import in.sp.main.exceptions.CategoryAlreadyExistsException;
import in.sp.main.repositories.CategoryRepository;

@Service
public class CategoryServiceImpl implements CategoryService {

	@Autowired
	private CategoryRepository categoryRepository;

	@Override
	public Category addCategory(CategoryRequest request) {

		if (categoryRepository.existsByName(request.getName())) {
			throw new CategoryAlreadyExistsException("Category already exists");
		}

		Category category = new Category();
		category.setName(request.getName());
		category.setDescription(request.getDescription());

		return categoryRepository.save(category);
	}

	@Override
	public List<Category> getAllCategories() {
		return categoryRepository.findAll();
	}

	@Override
	public Category updateCategory(Long id, CategoryRequest request) {

		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Category not found"));

		if (!category.getName().equalsIgnoreCase(request.getName())
				&& categoryRepository.existsByName(request.getName())) {
			throw new CategoryAlreadyExistsException("Category already exists");
		}

		category.setName(request.getName());
		category.setDescription(request.getDescription());

		return categoryRepository.save(category);
	}

	@Override
	public String deleteCategory(Long id) {

		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Category not found"));

		categoryRepository.delete(category);

		return "Category deleted successfully";
	}

}
