package com.gestao.os.mapper;

import com.gestao.os.model.dto.user.UserRequest;
import com.gestao.os.model.dto.user.UserResponse;
import com.gestao.os.model.entity.User;
import com.gestao.os.model.vo.Email;
import org.mapstruct.*;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface UserMapper {

    @Mapping(target = "email", expression = "java(user.getEmail() != null ? user.getEmail().getValue() : null)")
    UserResponse toResponse(User user);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "email", expression = "java(new com.gestao.os.model.vo.Email(request.getEmail()))")
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "active", constant = "true")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    User toEntity(UserRequest request);
}
