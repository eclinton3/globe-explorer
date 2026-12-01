package com.globe.explorer;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PhotoRepository extends JpaRepository<Photo, Long> {
    List<Photo> findByPlaceIdOrderByIdAsc(Long placeId);
    long countByPlaceId(Long placeId);
}
