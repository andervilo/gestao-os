package com.gestao.os.repository;

import com.gestao.os.model.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, UUID>, JpaSpecificationExecutor<Vehicle> {
    @Query("SELECT v FROM Vehicle v WHERE v.licensePlate.value = :plate")
    Optional<Vehicle> findByLicensePlate(String plate);

    @Query("SELECT COUNT(v) > 0 FROM Vehicle v WHERE v.licensePlate.value = :plate")
    boolean existsByLicensePlate(String plate);

    @Query("SELECT COUNT(v) > 0 FROM Vehicle v WHERE v.licensePlate.value = :plate AND v.id <> :id")
    boolean existsByLicensePlateAndIdNot(String plate, UUID id);
}
