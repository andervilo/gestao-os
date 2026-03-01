package com.gestao.os.repository;

import com.gestao.os.model.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, UUID>, JpaSpecificationExecutor<Customer> {
    @Query("SELECT c FROM Customer c WHERE c.cpfCnpj.value = :cpfCnpj")
    Optional<Customer> findByCpfCnpj(String cpfCnpj);

    @Query("SELECT COUNT(c) > 0 FROM Customer c WHERE c.cpfCnpj.value = :cpfCnpj")
    boolean existsByCpfCnpj(String cpfCnpj);

    @Query("SELECT COUNT(c) > 0 FROM Customer c WHERE c.cpfCnpj.value = :cpfCnpj AND c.id <> :id")
    boolean existsByCpfCnpjAndIdNot(String cpfCnpj, UUID id);
}
