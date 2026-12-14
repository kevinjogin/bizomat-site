---
book: production-kitting-and-material-readiness
chapterSlug: check-component-availability
order: 3
title: "Check component availability"
description: "Distinguish physical stock from material that can be allocated now and receipts usable by the deadline."
draft: false
---

A stock report printed before the receiving team starts work gives a different answer from one printed after inspection. Both may be correct. The person promising the material needs to say which event makes a piece usable and when that event has to happen.

## Count by physical location

The clip record shows 900 pieces. A marked container holds 59 from a suspect batch. Those pieces are included in the 900 and cannot be issued. The other 841 have been checked and are free of reservations in the opening case. Write the calculation alongside the container references so the next shift can repeat it.

A common source of error is a report that already excludes blocked locations. If the figure on that report is 841, subtracting the same 59 again produces an invented shortage. Trace a single blocked lot through the report before deciding which field to use.

## Give a receipt a usable time

The buyer has confirmation for another hundred. Ask when they reach the dock, who checks the paperwork and when the released quantity reaches the picking location. If all hundred clear in time, the order can count on 941 pieces by the deadline. Until then only 841 belong in the current column.

For the worksheets below, one carton of 20 is expected to clear after the deadline. The supplier still ships a hundred. The change affects only the portion eligible for this job. Mark the late carton against a later opportunity and retain its original purchase reference.

## Reconcile protected demand

An earlier service job might have a claim on some of the usable pieces. Ask whether that claim is attached to a particular lot. A reserved piece that is also under inspection must be excluded only once. In the following examples held and reserved balances are separate groups.

At handover, read the physical total aloud and account for every part of it as held, protected or available. Then read the incoming schedule separately. A verbal promise to send another carton belongs in a follow up list until its quantity and eligible time are confirmed.

Use one common clock across the three records. The first changes inspection status, the second introduces another customer and the third changes a shipment. For each, identify which number could be printed on a pick ticket right now. The final column describes the planning position at the agreed cut off and can change while the ticket is still in the queue.

Review the preceding method in [Count complete kits](/reados/publications/production-kitting-and-material-readiness/count-complete-kits/).

```figure
type: layers
title: From location count to timed supply
caption: Distinguish physical stock from material that can be allocated now and receipts usable by the deadline.
- Record | Location count
- Calculate | Free pieces
- Check | Timed supply
```

```figure
type: svg
title: A hold on the shelf
caption: Deadline supply against held in the a hold on the shelf worksheet. Lines connect simulated observations.
alt: The plotted values range from 897.00000 to 945.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Deadline supply</text>
<text class="txs" x="3" y="70">950.76</text>
<text class="txs" x="3" y="178">891.24</text>
<text class="txs" x="82" y="193">35.0</text>
<text class="txs" x="388" y="193">83.0</text>
<text class="txs" x="172" y="220">Held</text>
<path class="la" d="M90.00 77.45 L104.58 81.08 L119.17 84.71 L133.75 88.34 L148.33 91.97 L162.92 95.60 L177.50 99.23 L192.08 102.85 L206.67 106.48 L221.25 110.11 L235.83 113.74 L250.42 117.37 L265.00 121.00 L279.58 124.63 L294.17 128.26 L308.75 131.89 L323.33 135.52 L337.92 139.15 L352.50 142.77 L367.08 146.40 L381.67 150.03 L396.25 153.66 L410.83 157.29 L425.42 160.92 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="81.08" r="3"/>
<circle class="bxa" cx="119.17" cy="84.71" r="3"/>
<circle class="bxa" cx="133.75" cy="88.34" r="3"/>
<circle class="bxa" cx="148.33" cy="91.97" r="3"/>
<circle class="bxa" cx="162.92" cy="95.60" r="3"/>
<circle class="bxa" cx="177.50" cy="99.23" r="3"/>
<circle class="bxa" cx="192.08" cy="102.85" r="3"/>
<circle class="bxa" cx="206.67" cy="106.48" r="3"/>
<circle class="bxa" cx="221.25" cy="110.11" r="3"/>
<circle class="bxa" cx="235.83" cy="113.74" r="3"/>
<circle class="bxa" cx="250.42" cy="117.37" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="124.63" r="3"/>
<circle class="bxa" cx="294.17" cy="128.26" r="3"/>
<circle class="bxa" cx="308.75" cy="131.89" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="337.92" cy="139.15" r="3"/>
<circle class="bxa" cx="352.50" cy="142.77" r="3"/>
<circle class="bxa" cx="367.08" cy="146.40" r="3"/>
<circle class="bxa" cx="381.67" cy="150.03" r="3"/>
<circle class="bxa" cx="396.25" cy="153.66" r="3"/>
<circle class="bxa" cx="410.83" cy="157.29" r="3"/>
<circle class="bxa" cx="425.42" cy="160.92" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · A hold on the shelf

Find the record where the held quantity reaches 59. What could be supplied now and what could be supplied after the eligible receipt?

| Trial | Held | Reserved | Due | Count | Late | Free | Eligible receipt | By cut off |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 35 | 0 | 100 | 900 | 20 | 865 | 80 | 945 |
| 2 | 37 | 0 | 100 | 900 | 20 | 863 | 80 | 943 |
| 3 | 39 | 0 | 100 | 900 | 20 | 861 | 80 | 941 |
| 4 | 41 | 0 | 100 | 900 | 20 | 859 | 80 | 939 |
| 5 | 43 | 0 | 100 | 900 | 20 | 857 | 80 | 937 |
| 6 | 45 | 0 | 100 | 900 | 20 | 855 | 80 | 935 |
| 7 | 47 | 0 | 100 | 900 | 20 | 853 | 80 | 933 |
| 8 | 49 | 0 | 100 | 900 | 20 | 851 | 80 | 931 |
| 9 | 51 | 0 | 100 | 900 | 20 | 849 | 80 | 929 |
| 10 | 53 | 0 | 100 | 900 | 20 | 847 | 80 | 927 |
| 11 | 55 | 0 | 100 | 900 | 20 | 845 | 80 | 925 |
| 12 | 57 | 0 | 100 | 900 | 20 | 843 | 80 | 923 |
| 13 | 59 | 0 | 100 | 900 | 20 | 841 | 80 | 921 |
| 14 | 61 | 0 | 100 | 900 | 20 | 839 | 80 | 919 |
| 15 | 63 | 0 | 100 | 900 | 20 | 837 | 80 | 917 |
| 16 | 65 | 0 | 100 | 900 | 20 | 835 | 80 | 915 |
| 17 | 67 | 0 | 100 | 900 | 20 | 833 | 80 | 913 |
| 18 | 69 | 0 | 100 | 900 | 20 | 831 | 80 | 911 |
| 19 | 71 | 0 | 100 | 900 | 20 | 829 | 80 | 909 |
| 20 | 73 | 0 | 100 | 900 | 20 | 827 | 80 | 907 |
| 21 | 75 | 0 | 100 | 900 | 20 | 825 | 80 | 905 |
| 22 | 77 | 0 | 100 | 900 | 20 | 823 | 80 | 903 |
| 23 | 79 | 0 | 100 | 900 | 20 | 821 | 80 | 901 |
| 24 | 81 | 0 | 100 | 900 | 20 | 819 | 80 | 899 |
| 25 | 83 | 0 | 100 | 900 | 20 | 817 | 80 | 897 |


### Interpretation

Trial 13 leaves 841 pieces on the shelf. The incoming hundred contains 20 late pieces in this variation, giving 921 by the deadline. Using the full 100 would overstate timed supply by 20 and might leave ten assemblies incomplete.

## Record B · A second customer

An older order has a protected reservation of 65 pieces. Work out how much of the original 900 can be transferred and what stays behind.

| Trial | Held | Reserved | Due | Count | Late | Free | Eligible receipt | By cut off |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 59 | 0 | 100 | 900 | 20 | 841 | 80 | 921 |
| 2 | 59 | 5 | 100 | 900 | 20 | 836 | 80 | 916 |
| 3 | 59 | 10 | 100 | 900 | 20 | 831 | 80 | 911 |
| 4 | 59 | 15 | 100 | 900 | 20 | 826 | 80 | 906 |
| 5 | 59 | 20 | 100 | 900 | 20 | 821 | 80 | 901 |
| 6 | 59 | 25 | 100 | 900 | 20 | 816 | 80 | 896 |
| 7 | 59 | 30 | 100 | 900 | 20 | 811 | 80 | 891 |
| 8 | 59 | 35 | 100 | 900 | 20 | 806 | 80 | 886 |
| 9 | 59 | 40 | 100 | 900 | 20 | 801 | 80 | 881 |
| 10 | 59 | 45 | 100 | 900 | 20 | 796 | 80 | 876 |
| 11 | 59 | 50 | 100 | 900 | 20 | 791 | 80 | 871 |
| 12 | 59 | 55 | 100 | 900 | 20 | 786 | 80 | 866 |
| 13 | 59 | 60 | 100 | 900 | 20 | 781 | 80 | 861 |
| 14 | 59 | 65 | 100 | 900 | 20 | 776 | 80 | 856 |
| 15 | 59 | 70 | 100 | 900 | 20 | 771 | 80 | 851 |
| 16 | 59 | 75 | 100 | 900 | 20 | 766 | 80 | 846 |
| 17 | 59 | 80 | 100 | 900 | 20 | 761 | 80 | 841 |
| 18 | 59 | 85 | 100 | 900 | 20 | 756 | 80 | 836 |
| 19 | 59 | 90 | 100 | 900 | 20 | 751 | 80 | 831 |
| 20 | 59 | 95 | 100 | 900 | 20 | 746 | 80 | 826 |
| 21 | 59 | 100 | 100 | 900 | 20 | 741 | 80 | 821 |
| 22 | 59 | 105 | 100 | 900 | 20 | 736 | 80 | 816 |
| 23 | 59 | 110 | 100 | 900 | 20 | 731 | 80 | 811 |
| 24 | 59 | 115 | 100 | 900 | 20 | 726 | 80 | 806 |
| 25 | 59 | 120 | 100 | 900 | 20 | 721 | 80 | 801 |


### Interpretation

Trial 14 leaves 776 available for transfer. The 59 on hold and 65 protected pieces make up the other 124. Record both reasons in the handover. Releasing the older reservation without authority would conceal a shortage on another customer order.

## Exercise · A split shipment

If the supplier offers 130 pieces but 20 consistently miss inspection, what quantity belongs in the deadline column? How many more are needed for 1,000?

| Trial | Held | Reserved | Due | Count | Late | Free | Eligible receipt | By cut off |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 59 | 0 | 20 | 900 | 20 | 841 | 0 | 841 |
| 2 | 59 | 0 | 25 | 900 | 20 | 841 | 5 | 846 |
| 3 | 59 | 0 | 30 | 900 | 20 | 841 | 10 | 851 |
| 4 | 59 | 0 | 35 | 900 | 20 | 841 | 15 | 856 |
| 5 | 59 | 0 | 40 | 900 | 20 | 841 | 20 | 861 |
| 6 | 59 | 0 | 45 | 900 | 20 | 841 | 25 | 866 |
| 7 | 59 | 0 | 50 | 900 | 20 | 841 | 30 | 871 |
| 8 | 59 | 0 | 55 | 900 | 20 | 841 | 35 | 876 |
| 9 | 59 | 0 | 60 | 900 | 20 | 841 | 40 | 881 |
| 10 | 59 | 0 | 65 | 900 | 20 | 841 | 45 | 886 |
| 11 | 59 | 0 | 70 | 900 | 20 | 841 | 50 | 891 |
| 12 | 59 | 0 | 75 | 900 | 20 | 841 | 55 | 896 |
| 13 | 59 | 0 | 80 | 900 | 20 | 841 | 60 | 901 |
| 14 | 59 | 0 | 85 | 900 | 20 | 841 | 65 | 906 |
| 15 | 59 | 0 | 90 | 900 | 20 | 841 | 70 | 911 |
| 16 | 59 | 0 | 95 | 900 | 20 | 841 | 75 | 916 |
| 17 | 59 | 0 | 100 | 900 | 20 | 841 | 80 | 921 |
| 18 | 59 | 0 | 105 | 900 | 20 | 841 | 85 | 926 |
| 19 | 59 | 0 | 110 | 900 | 20 | 841 | 90 | 931 |
| 20 | 59 | 0 | 115 | 900 | 20 | 841 | 95 | 936 |
| 21 | 59 | 0 | 120 | 900 | 20 | 841 | 100 | 941 |
| 22 | 59 | 0 | 125 | 900 | 20 | 841 | 105 | 946 |
| 23 | 59 | 0 | 130 | 900 | 20 | 841 | 110 | 951 |
| 24 | 59 | 0 | 135 | 900 | 20 | 841 | 115 | 956 |
| 25 | 59 | 0 | 140 | 900 | 20 | 841 | 120 | 961 |


### Worked answer

At trial 23 the timely portion is 110. Combine it with 841 to reach 951, leaving 49 pieces to find. Ask for the confirmed time of the final inspection on those 20 before using them in a revised plan.
