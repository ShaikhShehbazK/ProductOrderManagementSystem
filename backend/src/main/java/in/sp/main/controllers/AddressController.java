
package in.sp.main.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import in.sp.main.entities.Address;
import in.sp.main.services.AddressService;

@RestController
@RequestMapping("/user/addresses")
public class AddressController {

    @Autowired
    private AddressService addressService;

    @PostMapping
    public ResponseEntity<Address> addAddress(
            Authentication authentication,
            @RequestBody Address address) {

        String email = authentication.getName();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(addressService.addAddress(email, address));
    }

    @GetMapping
    public ResponseEntity<List<Address>> getMyAddresses(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(addressService.getMyAddresses(email));
    }
}
