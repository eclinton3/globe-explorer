package com.globe.explorer;

import java.time.Duration;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class PhotoController {
    private final PhotoService service;

    public PhotoController(PhotoService service) { this.service = service; }

    @GetMapping("/places/{placeId}/photos")
    public PhotoService.PhotoList list(@PathVariable Long placeId) { return service.list(placeId); }

    @PostMapping(value = "/places/{placeId}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PhotoService.PhotoView upload(@PathVariable Long placeId, @RequestParam("file") MultipartFile file) {
        return service.add(placeId, file);
    }

    @GetMapping("/photos/{id}/file")
    public ResponseEntity<Resource> file(@PathVariable Long id) {
        Photo p = service.get(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(p.getContentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).immutable()) // a photo's bytes never change
                .header("X-Content-Type-Options", "nosniff")
                .body(new FileSystemResource(service.fileFor(p)));
    }

    @DeleteMapping("/photos/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
