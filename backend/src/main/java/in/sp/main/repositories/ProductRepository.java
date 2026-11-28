package in.sp.main.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import in.sp.main.entities.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByName(String name);

    boolean existsByName(String name);

    List<Product> findByCategoryId(Long categoryId);

    List<Product> findByEnabledTrue();

    List<Product> findByEnabledTrueAndCategoryId(Long categoryId);
}