package com.gestao.os.mapper;

import com.gestao.os.model.dto.customer.CustomerRequest;
import com.gestao.os.model.dto.customer.CustomerResponse;
import com.gestao.os.model.entity.Customer;
import com.gestao.os.model.vo.*;
import org.mapstruct.*;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface CustomerMapper {

    @Mapping(target = "cpfCnpj", expression = "java(customer.getCpfCnpj() != null ? customer.getCpfCnpj().getValue() : null)")
    @Mapping(target = "email", expression = "java(customer.getEmail() != null ? customer.getEmail().getValue() : null)")
    @Mapping(target = "phone", expression = "java(customer.getPhone() != null ? customer.getPhone().getValue() : null)")
    @Mapping(target = "address", expression = "java(customer.getEndereco() != null ? customer.getEndereco().getAddress() : null)")
    @Mapping(target = "city", expression = "java(customer.getEndereco() != null ? customer.getEndereco().getCity() : null)")
    @Mapping(target = "state", expression = "java(customer.getEndereco() != null ? customer.getEndereco().getState() : null)")
    @Mapping(target = "zipCode", expression = "java(customer.getEndereco() != null ? customer.getEndereco().getZipCode() : null)")
    CustomerResponse toResponse(Customer customer);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "cpfCnpj", expression = "java(new com.gestao.os.model.vo.Documento(request.getCpfCnpj()))")
    @Mapping(target = "email", expression = "java(request.getEmail() != null ? new com.gestao.os.model.vo.Email(request.getEmail()) : null)")
    @Mapping(target = "phone", expression = "java(request.getPhone() != null ? new com.gestao.os.model.vo.Telefone(request.getPhone()) : null)")
    @Mapping(target = "endereco", expression = "java(new com.gestao.os.model.vo.Endereco(request.getAddress(), request.getCity(), request.getState(), request.getZipCode()))")
    @Mapping(target = "active", constant = "true")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Customer toEntity(CustomerRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "cpfCnpj", expression = "java(new com.gestao.os.model.vo.Documento(request.getCpfCnpj()))")
    @Mapping(target = "email", expression = "java(request.getEmail() != null ? new com.gestao.os.model.vo.Email(request.getEmail()) : null)")
    @Mapping(target = "phone", expression = "java(request.getPhone() != null ? new com.gestao.os.model.vo.Telefone(request.getPhone()) : null)")
    @Mapping(target = "endereco", expression = "java(new com.gestao.os.model.vo.Endereco(request.getAddress(), request.getCity(), request.getState(), request.getZipCode()))")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntity(CustomerRequest request, @MappingTarget Customer customer);
}
