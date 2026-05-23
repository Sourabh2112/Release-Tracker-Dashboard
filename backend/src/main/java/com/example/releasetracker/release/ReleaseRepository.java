package com.example.releasetracker.release;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReleaseRepository extends JpaRepository<ReleaseRecord, UUID> {
}
