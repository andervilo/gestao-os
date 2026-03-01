package com.gestao.os.model.entity;

import com.gestao.os.model.enums.PersonType;
import com.gestao.os.model.vo.Documento;
import com.gestao.os.model.vo.Email;
import com.gestao.os.model.vo.Endereco;
import com.gestao.os.model.vo.Telefone;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "customers")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 150)
    private String name;

    @Embedded
    private Documento cpfCnpj;

    @Enumerated(EnumType.STRING)
    @Column(name = "person_type", nullable = false, length = 2)
    private PersonType personType;

    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "email", length = 150))
    private Email email;

    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "phone", length = 20))
    private Telefone phone;

    @Embedded
    private Endereco endereco;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
