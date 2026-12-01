package com.globe.explorer;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/places")
public class PlaceController {
    private final PlaceRepository repo;
    private final PhotoService photos;

    public PlaceController(PlaceRepository repo, PhotoService photos) {
        this.repo = repo;
        this.photos = photos;
    }

    @GetMapping
    public List<Place> list() { return repo.findAllByOrderByVisitedOnDescIdDesc(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Place create(@Valid @RequestBody Place place) { return repo.save(place); }

    @PutMapping("/{id}")
    public ResponseEntity<Place> update(@PathVariable Long id, @Valid @RequestBody Place in) {
        return repo.findById(id).map(p -> {
            p.setName(in.getName());
            p.setLat(in.getLat());
            p.setLng(in.getLng());
            p.setVisitedOn(in.getVisitedOn());
            p.setNotes(in.getNotes());
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        photos.deleteAllForPlace(id); // remove the place's photo files too
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
