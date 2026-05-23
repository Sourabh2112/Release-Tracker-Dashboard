package com.example.releasetracker.release;

import java.time.LocalDate;
import java.time.LocalTime;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class SeedData implements CommandLineRunner {
    private final ReleaseRepository releaseRepository;

    public SeedData(ReleaseRepository releaseRepository) {
        this.releaseRepository = releaseRepository;
    }

    @Override
    public void run(String... args) {
        if (releaseRepository.count() > 0) {
            return;
        }

        ReleaseRecord release = new ReleaseRecord();
        release.setReleaseName("PLL-Auth-Update");
        release.setVersion("2026.05.PROD");
        release.setEnvironment("Production");
        release.setReleaseDate(LocalDate.of(2026, 5, 17));
        release.setReleaseTime(LocalTime.of(21, 30));
        release.setOwner("Sara K.");
        release.setSupportDoc("Auth release support doc");
        release.setDescription("Post-production validation for authentication timeout and login reliability update.");
        release.setStatus(ReleaseStatus.PENDING);

        ValidationItem validation = new ValidationItem();
        validation.setCategory("Smoke Test");
        validation.setDescription("Validate login, logout, and session timeout flow.");
        validation.setEvidenceName("auth-smoke-results.pdf");
        validation.setProviderName("QA Team");
        validation.setApproverName("Ravi M.");
        validation.setStatus(ValidationStatus.PENDING);

        release.getValidations().add(validation);
        releaseRepository.save(release);
    }
}
