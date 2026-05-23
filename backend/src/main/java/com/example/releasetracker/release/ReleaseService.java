package com.example.releasetracker.release;

import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReleaseService {
    private final ReleaseRepository releaseRepository;

    public ReleaseService(ReleaseRepository releaseRepository) {
        this.releaseRepository = releaseRepository;
    }

    public List<ReleaseRecord> findAll() {
        return releaseRepository.findAll();
    }

    public ReleaseRecord findById(UUID id) {
        return releaseRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Release not found: " + id));
    }

    @Transactional
    public ReleaseRecord create(ReleaseRecord releaseRecord) {
        releaseRecord.setId(null);
        return releaseRepository.save(releaseRecord);
    }

    @Transactional
    public ReleaseRecord update(UUID id, ReleaseRecord request) {
        ReleaseRecord release = findById(id);
        release.setReleaseName(request.getReleaseName());
        release.setVersion(request.getVersion());
        release.setEnvironment(request.getEnvironment());
        release.setReleaseDate(request.getReleaseDate());
        release.setReleaseTime(request.getReleaseTime());
        release.setOwner(request.getOwner());
        release.setSupportDoc(request.getSupportDoc());
        release.setDescription(request.getDescription());
        release.setStatus(request.getStatus());
        release.setValidations(request.getValidations());
        return releaseRepository.save(release);
    }

    public void delete(UUID id) {
        releaseRepository.deleteById(id);
    }
}
