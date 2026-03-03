package com.gestao.os.mapper;

import com.gestao.os.model.dto.part.PartRequest;
import com.gestao.os.model.dto.part.PartResponse;
import com.gestao.os.model.entity.Part;
import org.mapstruct.*;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface PartMapper {

    @Mapping(target = "lowStock", expression = "java(part.getStockQuantity() <= part.getMinStockLevel())")
    PartResponse toResponse(Part part);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "active", constant = "true")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Part toEntity(PartRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntity(PartRequest request, @MappingTarget Part part);
}
