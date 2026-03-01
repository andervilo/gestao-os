package com.gestao.os.mapper;

import com.gestao.os.model.dto.vehicle.VehicleRequest;
import com.gestao.os.model.dto.vehicle.VehicleResponse;
import com.gestao.os.model.entity.Vehicle;
import org.mapstruct.*;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface VehicleMapper {

    @Mapping(target = "customerId", source = "customer.id")
    @Mapping(target = "customerName", source = "customer.name")
    @Mapping(target = "licensePlate", expression = "java(vehicle.getLicensePlate() != null ? vehicle.getLicensePlate().getValue() : null)")
    @Mapping(target = "year", expression = "java(vehicle.getYear() != null ? vehicle.getYear().getValue() : null)")
    VehicleResponse toResponse(Vehicle vehicle);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customer", ignore = true)
    @Mapping(target = "licensePlate", expression = "java(new com.gestao.os.model.vo.Placa(request.getLicensePlate()))")
    @Mapping(target = "year", expression = "java(new com.gestao.os.model.vo.Ano(request.getYear()))")
    @Mapping(target = "active", constant = "true")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Vehicle toEntity(VehicleRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customer", ignore = true)
    @Mapping(target = "licensePlate", expression = "java(new com.gestao.os.model.vo.Placa(request.getLicensePlate()))")
    @Mapping(target = "year", expression = "java(new com.gestao.os.model.vo.Ano(request.getYear()))")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntity(VehicleRequest request, @MappingTarget Vehicle vehicle);
}
