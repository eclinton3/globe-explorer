package com.globe.explorer;

import jakarta.persistence.*;
import java.time.Instant;

/** Metadata for one uploaded photo. The image itself lives on disk under {@code globe.photos-dir}. */
@Entity
public class Photo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long placeId;
    private String filename;     // generated name on disk, never the uploaded one
    private String contentType;  // detected from the file's bytes, not trusted from the client
    private long size;
    private Instant createdAt = Instant.now();

    protected Photo() {}

    public Photo(Long placeId, String filename, String contentType, long size) {
        this.placeId = placeId;
        this.filename = filename;
        this.contentType = contentType;
        this.size = size;
    }

    public Long getId() { return id; }
    public Long getPlaceId() { return placeId; }
    public String getFilename() { return filename; }
    public String getContentType() { return contentType; }
    public long getSize() { return size; }
    public Instant getCreatedAt() { return createdAt; }
}
