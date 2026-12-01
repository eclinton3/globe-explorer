package com.globe.explorer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PhotoService {
    public record PhotoView(Long id, String url) {}
    public record PhotoList(int max, List<PhotoView> photos) {}

    private final PhotoRepository photos;
    private final PlaceRepository places;
    private final Path dir;
    private final int max;

    public PhotoService(PhotoRepository photos, PlaceRepository places,
                        @Value("${globe.photos-dir}") String dir,
                        @Value("${globe.max-photos-per-place:10}") int max) throws IOException {
        this.photos = photos;
        this.places = places;
        this.max = max;
        this.dir = Path.of(dir).toAbsolutePath().normalize();
        Files.createDirectories(this.dir);
    }

    private static PhotoView view(Photo p) {
        return new PhotoView(p.getId(), "/api/photos/" + p.getId() + "/file");
    }

    private void requirePlace(Long placeId) {
        if (!places.existsById(placeId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Place not found");
    }

    public PhotoList list(Long placeId) {
        requirePlace(placeId);
        return new PhotoList(max, photos.findByPlaceIdOrderByIdAsc(placeId).stream().map(PhotoService::view).toList());
    }

    // synchronized so two simultaneous uploads can't both slip under the limit
    public synchronized PhotoView add(Long placeId, MultipartFile file) {
        requirePlace(placeId);
        if (photos.countByPlaceId(placeId) >= max) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This place already has " + max + " photos");
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read the upload");
        }
        String ext = detectExtension(bytes);
        if (ext == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Not a valid JPEG, PNG, or WebP image");

        String stored = UUID.randomUUID() + "." + ext;
        try {
            Files.write(dir.resolve(stored), bytes);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save the photo");
        }
        try {
            return view(photos.save(new Photo(placeId, stored, contentTypeFor(ext), bytes.length)));
        } catch (RuntimeException e) {
            deleteFile(stored);
            throw e;
        }
    }

    public Photo get(Long id) {
        return photos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Photo not found"));
    }

    public Path fileFor(Photo p) {
        Path f = dir.resolve(p.getFilename()).normalize();
        if (!f.startsWith(dir) || !Files.exists(f)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Photo file missing");
        return f;
    }

    public void delete(Long id) {
        Photo p = get(id);
        photos.delete(p);
        deleteFile(p.getFilename());
    }

    public void deleteAllForPlace(Long placeId) {
        for (Photo p : photos.findByPlaceIdOrderByIdAsc(placeId)) {
            photos.delete(p);
            deleteFile(p.getFilename());
        }
    }

    private void deleteFile(String name) {
        try {
            Files.deleteIfExists(dir.resolve(name));
        } catch (IOException ignored) { /* an orphaned file is harmless */ }
    }

    // Identify the image by its first bytes instead of trusting the filename or client-sent type
    private static String detectExtension(byte[] b) {
        if (b.length > 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "jpg";
        if (b.length > 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "png";
        if (b.length > 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "webp";
        return null;
    }

    private static String contentTypeFor(String ext) {
        return switch (ext) {
            case "jpg" -> "image/jpeg";
            case "png" -> "image/png";
            default -> "image/webp";
        };
    }
}
