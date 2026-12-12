---
book: inspecting-a-dovetail-slide
chapterSlug: define-the-reference-face
order: 1
title: "Define the reference face"
description: "Recover the male root and female floor as distinct width planes before comparing the assembled cross sections."
draft: false
---

The replacement slide enters the guide with room to spare. Halfway along it stops. The store card says both pieces are thirty millimetres wide. Which thirty millimetres? On a dovetail, width changes with height. A width observed at the bottom of a guide and a width inferred at the shoulder of a slide can each be correct and still be an unsafe pair of numbers to subtract.

This is an illustration. At Linden Gauge School the replacement slide is a stationary teaching assembly with symmetric straight flanks. The nominal male section has a 30.000 mm theoretical narrow root width and a 6.000 mm flank height. Its sixty-degree angle is measured between a flank and the horizontal reference face. The female floor lies 6.250 mm from the male shoulder plane in the specified registration. Its nominal theoretical floor width is approximately 37.296878 mm. These dimensions give a nominal 0.080 mm total horizontal width difference at the shoulder and a separate 0.250 mm gap between tip and floor.

```figure
type: svg
title: Compare the two widths on the same line
caption: Schematic assembly section. The clearances are enlarged. The male tip stops short of the guide floor.
alt: A flared male slide sits inside a wider female recess. Both widths are compared on one horizontal line.
viewbox: 0 0 500 240
body:
<path class="la" d="M32 190H154L87 74H413L346 190H468"/>
<path class="lf" d="M40 176H128L55 50H445L372 176H460"/>
<path class="lf dsh" d="M60 133H440"/>
<text class="txs" x="191" y="38">Guide floor</text>
<text class="txs" x="197" y="103">Male tip</text>
<text class="txs" x="173" y="158">Shared height</text>
<text class="txs" x="163" y="215">Shoulder plane</text>
```

## Build an assembly coordinate

Take height zero at the male shoulder and increase height towards the male tip and female floor. The male broadens with height. The female opening also broadens as the floor is approached. At height y the male width equals its root width plus twice y times the cotangent of the male angle. The female width equals its floor width less twice the remaining distance to its floor times the cotangent of the female angle.

Subtract the first width from the second at the same height. This gives total horizontal clearance in a symmetric transverse model. A centred assembly would divide the difference between two sides horizontally. Clearance measured normal to a flank has a different projection. A shifted slide can contact one side even when the total width difference is positive. Name the quantity actually used for the check before applying a limit.

## Recover a theoretical corner from real faces

The drawing’s root width may refer to the intersection of extended straight surfaces. In real metal a relief or small radius may remove the sharp corner entirely. A direct calliper reading on the rounding is then not the specified theoretical intersection. The rod method infers a width from verified flank and reference-face contacts. A rod resting on the rounding measures a different geometry.

Give the two reference faces separate names on the inspection card. Add the physical separation between them for the assembly condition under study. Two slips each saying base width do not establish a common plane. When the assembly rocks, its actual registration can change. The simplified calculation assumes the prescribed registration can be recovered independently. It does not establish how a free component actually settled.

A final reference is longitudinal position. Mark an entrance end and a positive direction on both parts. A transverse model at one station does not represent a full sliding stroke. Even when two part stations coincide in one assembly position, a different pair faces each other after the slide moves. The running investigation begins with a registered pair of sections and later asks how those pairs change with travel.

```figure
type: layers
title: Place both widths at one height
caption: Recover the male root and female floor as distinct width planes before comparing the assembled cross sections.
- Male reference | Narrow theoretical root at the shoulder
- Female reference | Wide theoretical floor dimension
- Registration | Locate the floor relative to the shoulder
```

```figure
type: svg
title: Unequal slopes in section
caption: Width gap mm against height from shoulder mm in the unequal slopes in section worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.02636 to 0.13806. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Width gap mm</text>
<text class="txs" x="12" y="73">0.1515</text>
<text class="txs" x="12" y="178">0.0130</text>
<text class="txs" x="82" y="193">0.00</text>
<text class="txs" x="419" y="193">6.00</text>
<text class="txs" x="172" y="220">Height from shoulder mm</text>
<path class="la" d="M90.00 77.45 L115.00 83.67 L140.00 89.90 L165.00 96.12 L190.00 102.33 L215.00 108.56 L240.00 114.78 L265.00 121.00 L290.00 127.22 L315.00 133.44 L340.00 139.67 L365.00 145.88 L390.00 152.10 L415.00 158.33 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="115.00" cy="83.67" r="3"/>
<circle class="bxa" cx="140.00" cy="89.90" r="3"/>
<circle class="bxa" cx="165.00" cy="96.12" r="3"/>
<circle class="bxa" cx="190.00" cy="102.33" r="3"/>
<circle class="bxa" cx="215.00" cy="108.56" r="3"/>
<circle class="bxa" cx="240.00" cy="114.78" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="290.00" cy="127.22" r="3"/>
<circle class="bxa" cx="315.00" cy="133.44" r="3"/>
<circle class="bxa" cx="340.00" cy="139.67" r="3"/>
<circle class="bxa" cx="365.00" cy="145.88" r="3"/>
<circle class="bxa" cx="390.00" cy="152.10" r="3"/>
<circle class="bxa" cx="415.00" cy="158.33" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Check the reference shift on tracing paper

In a transparent section drawing, hold the guide fixed and move the slide shoulder one tenth of a millimetre farther from the female floor. The available guide width at the shoulder decreases by twice that movement times the cotangent of the guide angle. At sixty degrees this is about 0.1155 mm, larger than the nominal 0.080 mm width gap. The tip-to-floor separation grows while the lateral width gap shrinks in this example. Referring to both merely as clearance conceals their opposite behaviour.

Return the slide to the original registered height and move it only along the longitudinal axis. The theoretical transverse widths at a given material section remain unchanged. Which guide section faces it may change. The two paper movements illustrate why both height registration and travel registration appear on the inspection sheet.


## Record A · A shared assembly plane

On this transverse sketch the male shoulder is the assembly zero and positive height runs towards the tip. The female floor lies at height 6.250 mm, its theoretical bottom width is 37.296878 mm and the male root is 30.000 mm wide. The respective flank angles from their horizontal reference faces are 60.00 and 60.00 degrees. Reconstruct the widths of both bodies at the same physical height before subtracting. The tip is at six millimetres in all four trials.

| Height from shoulder mm | Depth from floor mm | Male width mm | Female width mm | Width gap mm | Comparison |
| --- | --- | --- | --- | --- | --- |
| 0.0000 | 6.2500 | 30.00000 | 30.08000 | 0.08000 | Guide wider |
| 0.4286 | 5.8214 | 30.49487 | 30.57487 | 0.08000 | Guide wider |
| 0.8571 | 5.3929 | 30.98974 | 31.06974 | 0.08000 | Guide wider |
| 1.2857 | 4.9643 | 31.48461 | 31.56461 | 0.08000 | Guide wider |
| 1.7143 | 4.5357 | 31.97949 | 32.05949 | 0.08000 | Guide wider |
| 2.1429 | 4.1071 | 32.47436 | 32.55436 | 0.08000 | Guide wider |
| 2.5714 | 3.6786 | 32.96923 | 33.04923 | 0.08000 | Guide wider |
| 3.0000 | 3.2500 | 33.46410 | 33.54410 | 0.08000 | Guide wider |
| 3.4286 | 2.8214 | 33.95897 | 34.03897 | 0.08000 | Guide wider |
| 3.8571 | 2.3929 | 34.45384 | 34.53384 | 0.08000 | Guide wider |
| 4.2857 | 1.9643 | 34.94872 | 35.02872 | 0.08000 | Guide wider |
| 4.7143 | 1.5357 | 35.44359 | 35.52359 | 0.08000 | Guide wider |
| 5.1429 | 1.1071 | 35.93846 | 36.01846 | 0.08000 | Guide wider |
| 5.5714 | 0.6786 | 36.43333 | 36.51333 | 0.08000 | Guide wider |
| 6.0000 | 0.2500 | 36.92820 | 37.00820 | 0.08000 | Guide wider |


### Interpretation

The gap on total width is 0.08000 mm at the shoulder and 0.08000 mm at the tip. The two slopes are parallel, so the difference is constant with height. A changed registration can change all those gaps together. The separation between tip and floor is 0.250 mm along the section height direction. That separate floor clearance is not the lateral width difference tabulated here.

## Record B · Changing the floor depth

On this transverse sketch the male shoulder is the assembly zero and positive height runs towards the tip. The female floor lies at height 6.500 mm, its theoretical bottom width is 37.296878 mm and the male root is 30.000 mm wide. The respective flank angles from their horizontal reference faces are 60.00 and 60.00 degrees. Reconstruct the widths of both bodies at the same physical height before subtracting. The tip is at six millimetres in all four trials.

| Height from shoulder mm | Depth from floor mm | Male width mm | Female width mm | Width gap mm | Comparison |
| --- | --- | --- | --- | --- | --- |
| 0.0000 | 6.5000 | 30.00000 | 29.79132 | -0.20868 | Slide wider |
| 0.4286 | 6.0714 | 30.49487 | 30.28620 | -0.20868 | Slide wider |
| 0.8571 | 5.6429 | 30.98974 | 30.78107 | -0.20868 | Slide wider |
| 1.2857 | 5.2143 | 31.48461 | 31.27594 | -0.20868 | Slide wider |
| 1.7143 | 4.7857 | 31.97949 | 31.77081 | -0.20868 | Slide wider |
| 2.1429 | 4.3571 | 32.47436 | 32.26568 | -0.20868 | Slide wider |
| 2.5714 | 3.9286 | 32.96923 | 32.76055 | -0.20868 | Slide wider |
| 3.0000 | 3.5000 | 33.46410 | 33.25543 | -0.20868 | Slide wider |
| 3.4286 | 3.0714 | 33.95897 | 33.75030 | -0.20868 | Slide wider |
| 3.8571 | 2.6429 | 34.45384 | 34.24517 | -0.20868 | Slide wider |
| 4.2857 | 2.2143 | 34.94872 | 34.74004 | -0.20868 | Slide wider |
| 4.7143 | 1.7857 | 35.44359 | 35.23491 | -0.20868 | Slide wider |
| 5.1429 | 1.3571 | 35.93846 | 35.72978 | -0.20868 | Slide wider |
| 5.5714 | 0.9286 | 36.43333 | 36.22466 | -0.20868 | Slide wider |
| 6.0000 | 0.5000 | 36.92820 | 36.71953 | -0.20868 | Slide wider |


### Interpretation

The gap on total width is -0.20868 mm at the shoulder and -0.20868 mm at the tip. The two slopes are parallel, so the difference is constant with height. A changed registration can change all those gaps together. The separation between tip and floor is 0.500 mm along the section height direction. That separate floor clearance is not the lateral width difference tabulated here.

## Record C · A displaced shoulder

On this transverse sketch the male shoulder is the assembly zero and positive height runs towards the tip. The female floor lies at height 6.400 mm, its theoretical bottom width is 37.296878 mm and the male root is 30.000 mm wide. The respective flank angles from their horizontal reference faces are 60.00 and 60.00 degrees. Reconstruct the widths of both bodies at the same physical height before subtracting. The tip is at six millimetres in all four trials.

| Height from shoulder mm | Depth from floor mm | Male width mm | Female width mm | Width gap mm | Comparison |
| --- | --- | --- | --- | --- | --- |
| 0.0000 | 6.4000 | 30.00000 | 29.90679 | -0.09321 | Slide wider |
| 0.4286 | 5.9714 | 30.49487 | 30.40167 | -0.09321 | Slide wider |
| 0.8571 | 5.5429 | 30.98974 | 30.89654 | -0.09321 | Slide wider |
| 1.2857 | 5.1143 | 31.48461 | 31.39141 | -0.09321 | Slide wider |
| 1.7143 | 4.6857 | 31.97949 | 31.88628 | -0.09321 | Slide wider |
| 2.1429 | 4.2571 | 32.47436 | 32.38115 | -0.09321 | Slide wider |
| 2.5714 | 3.8286 | 32.96923 | 32.87602 | -0.09321 | Slide wider |
| 3.0000 | 3.4000 | 33.46410 | 33.37090 | -0.09321 | Slide wider |
| 3.4286 | 2.9714 | 33.95897 | 33.86577 | -0.09321 | Slide wider |
| 3.8571 | 2.5429 | 34.45384 | 34.36064 | -0.09321 | Slide wider |
| 4.2857 | 2.1143 | 34.94872 | 34.85551 | -0.09321 | Slide wider |
| 4.7143 | 1.6857 | 35.44359 | 35.35038 | -0.09321 | Slide wider |
| 5.1429 | 1.2571 | 35.93846 | 35.84525 | -0.09321 | Slide wider |
| 5.5714 | 0.8286 | 36.43333 | 36.34013 | -0.09321 | Slide wider |
| 6.0000 | 0.4000 | 36.92820 | 36.83500 | -0.09321 | Slide wider |


### Interpretation

The gap on total width is -0.09321 mm at the shoulder and -0.09321 mm at the tip. The two slopes are parallel, so the difference is constant with height. A changed registration can change all those gaps together. The separation between tip and floor is 0.400 mm along the section height direction. That separate floor clearance is not the lateral width difference tabulated here.

## Exercise · Unequal slopes in section

On this transverse sketch the male shoulder is the assembly zero and positive height runs towards the tip. The female floor lies at height 6.250 mm, its theoretical bottom width is 37.296878 mm and the male root is 30.000 mm wide. The respective flank angles from their horizontal reference faces are 59.80 and 60.20 degrees. Reconstruct the widths of both bodies at the same physical height before subtracting. The tip is at six millimetres in all four trials.

| Height from shoulder mm | Depth from floor mm | Male width mm | Female width mm | Width gap mm | Comparison |
| --- | --- | --- | --- | --- | --- |
| 0.0000 | 6.2500 | 30.00000 | 30.13806 | 0.13806 | Guide wider |
| 0.4286 | 5.8214 | 30.49887 | 30.62895 | 0.13008 | Guide wider |
| 0.8571 | 5.3929 | 30.99774 | 31.11984 | 0.12210 | Guide wider |
| 1.2857 | 4.9643 | 31.49661 | 31.61073 | 0.11412 | Guide wider |
| 1.7143 | 4.5357 | 31.99548 | 32.10162 | 0.10615 | Guide wider |
| 2.1429 | 4.1071 | 32.49435 | 32.59251 | 0.09817 | Guide wider |
| 2.5714 | 3.6786 | 32.99321 | 33.08340 | 0.09019 | Guide wider |
| 3.0000 | 3.2500 | 33.49208 | 33.57429 | 0.08221 | Guide wider |
| 3.4286 | 2.8214 | 33.99095 | 34.06518 | 0.07423 | Guide wider |
| 3.8571 | 2.3929 | 34.48982 | 34.55607 | 0.06625 | Guide wider |
| 4.2857 | 1.9643 | 34.98869 | 35.04696 | 0.05827 | Guide wider |
| 4.7143 | 1.5357 | 35.48756 | 35.53785 | 0.05030 | Guide wider |
| 5.1429 | 1.1071 | 35.98643 | 36.02874 | 0.04232 | Guide wider |
| 5.5714 | 0.6786 | 36.48530 | 36.51964 | 0.03434 | Guide wider |
| 6.0000 | 0.2500 | 36.98417 | 37.01053 | 0.02636 | Guide wider |


### Worked answer

The gap on total width is 0.13806 mm at the shoulder and 0.02636 mm at the tip. The two flank angles differ. Agreement at one height cannot establish clearance elsewhere. The ideal straight-profile gap reaches its minimum at an endpoint of the overlapping heights. The separation between tip and floor is 0.250 mm along the section height direction. That separate floor clearance is not the lateral width difference tabulated here.
