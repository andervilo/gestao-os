package com.gestao.os.mapper;

import com.gestao.os.model.dto.serviceorder.*;
import com.gestao.os.model.entity.PartUsage;
import com.gestao.os.model.entity.ServiceOrder;
import com.gestao.os.model.entity.ServiceOrderItem;
import org.mapstruct.*;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface ServiceOrderMapper {

    @Mapping(target = "customerId", source = "customer.id")
    @Mapping(target = "customerName", source = "customer.name")
    @Mapping(target = "vehicleId", source = "vehicle.id")
    @Mapping(target = "vehiclePlate", expression = "java(so.getVehicle().getLicensePlate() != null ? so.getVehicle().getLicensePlate().getValue() : null)")
    @Mapping(target = "vehicleModel", source = "vehicle.model")
    @Mapping(target = "mechanicId", source = "mechanic.id")
    @Mapping(target = "mechanicName", source = "mechanic.name")
    @Mapping(target = "createdById", source = "createdBy.id")
    @Mapping(target = "createdByName", source = "createdBy.name")
    ServiceOrderResponse toResponse(ServiceOrder so);

    @Mapping(target = "serviceId", source = "service.id")
    @Mapping(target = "serviceName", source = "service.name")
    @Mapping(target = "mechanicId", source = "mechanic.id")
    @Mapping(target = "mechanicName", source = "mechanic.name")
    ServiceOrderItemResponse toItemResponse(ServiceOrderItem item);

    @Mapping(target = "partId", source = "part.id")
    @Mapping(target = "partName", source = "part.name")
    PartUsageResponse toPartUsageResponse(PartUsage usage);
}
