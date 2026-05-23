package com.example.releasetracker.release;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderColumn;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
public class ReleaseRecord {
    @Id
    @GeneratedValue
    private UUID id;

    @NotBlank
    private String releaseName;

    @NotBlank
    private String version;

    @NotBlank
    private String environment;

    @NotNull
    private LocalDate releaseDate;

    @NotNull
    private LocalTime releaseTime;

    @NotBlank
    private String owner;

    private String supportDoc;

    @NotBlank
    private String description;

    @Enumerated(EnumType.STRING)
    private ReleaseStatus status = ReleaseStatus.PENDING;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderColumn(name = "sort_order")
    private List<ValidationItem> validations = new ArrayList<>();

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getReleaseName() {
        return releaseName;
    }

    public void setReleaseName(String releaseName) {
        this.releaseName = releaseName;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getEnvironment() {
        return environment;
    }

    public void setEnvironment(String environment) {
        this.environment = environment;
    }

    public LocalDate getReleaseDate() {
        return releaseDate;
    }

    public void setReleaseDate(LocalDate releaseDate) {
        this.releaseDate = releaseDate;
    }

    public LocalTime getReleaseTime() {
        return releaseTime;
    }

    public void setReleaseTime(LocalTime releaseTime) {
        this.releaseTime = releaseTime;
    }

    public String getOwner() {
        return owner;
    }

    public void setOwner(String owner) {
        this.owner = owner;
    }

    public String getSupportDoc() {
        return supportDoc;
    }

    public void setSupportDoc(String supportDoc) {
        this.supportDoc = supportDoc;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ReleaseStatus getStatus() {
        return status;
    }

    public void setStatus(ReleaseStatus status) {
        this.status = status;
    }

    public List<ValidationItem> getValidations() {
        return validations;
    }

    public void setValidations(List<ValidationItem> validations) {
        this.validations.clear();
        if (validations != null) {
            this.validations.addAll(validations);
        }
    }
}
