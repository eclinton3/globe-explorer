package com.globe.explorer;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/drop")
public class DailyDropController {

    public record Drop(String name, String blurb, double lat, double lng, String date) {}

    // Curated for v1. Later: sample the sphere uniformly + land polygons (Natural Earth + JTS).
    private static final List<Drop> SPOTS = List.of(
        new Drop("Salar de Uyuni, Bolivia", "The world's largest salt flat turns into a mirror after rain.", -20.1338, -67.4891, null),
        new Drop("Socotra, Yemen", "An island of dragon blood trees that look like alien umbrellas.", 12.4634, 53.8237, null),
        new Drop("Svalbard, Norway", "Polar bears, a global seed vault, and months of midnight sun.", 78.2232, 15.6267, null),
        new Drop("Kamchatka Peninsula, Russia", "Volcanoes, geysers, and more bears than roads.", 56.1000, 159.0000, null),
        new Drop("Tristan da Cunha", "The most remote inhabited island on Earth.", -37.1052, -12.2777, null),
        new Drop("Danakil Depression, Ethiopia", "Neon sulfur pools in one of the hottest places on the planet.", 14.2417, 40.3000, null),
        new Drop("Lake Baikal, Russia", "The deepest and oldest freshwater lake, frozen glass-clear in winter.", 53.5587, 108.1650, null),
        new Drop("Wadi Rum, Jordan", "Red sand canyons that doubled as Mars on film.", 29.5321, 35.4200, null),
        new Drop("Fiordland, New Zealand", "Mist-hung fjords carved by glaciers.", -45.4167, 167.7167, null),
        new Drop("Faroe Islands", "Grass-roofed villages and cliffs dropping into the North Atlantic.", 62.0000, -6.7833, null),
        new Drop("Atacama Desert, Chile", "Some weather stations here have never recorded rain.", -24.5000, -69.2500, null),
        new Drop("Lofoten, Norway", "Jagged peaks rising straight out of the Arctic sea.", 68.2000, 14.5667, null),
        new Drop("Ha Long Bay, Vietnam", "Thousands of limestone islands in emerald water.", 20.9101, 107.1839, null),
        new Drop("Easter Island (Rapa Nui)", "Nearly 900 moai statues, 3,500 km from the nearest continent.", -27.1127, -109.3497, null),
        new Drop("Cappadocia, Turkey", "Fairy chimneys, cave hotels, and hundreds of balloons at dawn.", 38.6431, 34.8289, null),
        new Drop("Torres del Paine, Chile", "Granite towers and turquoise glacial lakes in Patagonia.", -50.9423, -73.4068, null),
        new Drop("Zhangjiajie, China", "The floating-mountain pillars that inspired Pandora.", 29.3167, 110.4333, null),
        new Drop("Namib Desert, Namibia", "The oldest desert on Earth, with dunes over 300 m tall.", -24.7275, 15.3428, null),
        new Drop("Iceland Highlands", "Rhyolite mountains in orange, green, and blue.", 63.9917, -19.0667, null),
        new Drop("Bagan, Myanmar", "Over 2,000 temples scattered across a single plain.", 21.1717, 94.8585, null),
        new Drop("Yakutsk, Russia", "One of the coldest cities on Earth, built on permafrost.", 62.0355, 129.6755, null),
        new Drop("Pamir Highway, Tajikistan", "A road across the roof of the world.", 38.2000, 72.9000, null)
    );

    @GetMapping("/today")
    public Drop today() {
        LocalDate today = LocalDate.now();
        // Same date -> same seed -> same spot, all day.
        Drop d = SPOTS.get(new Random(today.toEpochDay()).nextInt(SPOTS.size()));
        return new Drop(d.name(), d.blurb(), d.lat(), d.lng(), today.toString());
    }
}
