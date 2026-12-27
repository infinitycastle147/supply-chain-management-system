package com.project.ims.Requests.Auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SelfRegisterRequest {
    private String name;

    private String email;

    private String password;

    private String phone;

    /** Only "customer" or "supplier" are accepted for self-registration. */
    private String role;

    private String address;

    private String pincode;
}
