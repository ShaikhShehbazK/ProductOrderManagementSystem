
package in.sp.main.exceptions;

public class CategoryAlreadyExistsException extends RuntimeException {

	private static final long serialVersionUID = 1L;
	
    public CategoryAlreadyExistsException(String message) {
        super(message);
    }
}
