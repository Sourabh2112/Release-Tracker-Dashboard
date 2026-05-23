package com.example.releasetracker.release;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/releases")
public class ReleaseController {
    private final ReleaseService releaseService;

    public ReleaseController(ReleaseService releaseService) {
        this.releaseService = releaseService;
    }

    @GetMapping
    public List<ReleaseRecord> list() {
        return releaseService.findAll();
    }

    @GetMapping("/{id}")
    public ReleaseRecord detail(@PathVariable UUID id) {
        return releaseService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReleaseRecord create(@Valid @RequestBody ReleaseRecord releaseRecord) {
        return releaseService.create(releaseRecord);
    }

    @PutMapping("/{id}")
    public ReleaseRecord update(@PathVariable UUID id, @Valid @RequestBody ReleaseRecord releaseRecord) {
        return releaseService.update(id, releaseRecord);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        releaseService.delete(id);
    }
}
