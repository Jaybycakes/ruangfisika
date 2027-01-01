/** Unit-specific teaching content for the teacher guides (bilingual). */
export type B = { id: string; en: string };
export type Guide = {
  objectives: B[];
  activities: { tab: B; task: B }[];
  questions: B[];
  misconceptions: { m: B; c: B }[];
};

const b = (id: string, en: string): B => ({ id, en });

export const GUIDES: Record<string, Guide> = {
  pengukuran: {
    objectives: [
      b("Membaca skala penggaris, jangka sorong, dan mikrometer sekrup dengan benar.", "Read a ruler, vernier caliper and micrometer screw gauge correctly."),
      b("Menuliskan hasil ukur beserta ketidakpastiannya (x ± Δx).", "Report a measurement with its uncertainty (x ± Δx)."),
      b("Menerapkan aturan angka penting pada operasi hitung.", "Apply significant-figure rules in calculations."),
      b("Menghitung kesalahan absolut, relatif, dan persentase.", "Calculate absolute, relative and percentage error."),
    ],
    activities: [
      { tab: b("Alat Ukur", "Instruments"), task: b("Ukur benda yang sama dengan ketiga alat. Bandingkan jumlah angka penting tiap hasil.", "Measure the same object with all three instruments. Compare the significant figures in each result.") },
      { tab: b("Angka Penting", "Significant Figures"), task: b("Kerjakan latihan bersama; minta siswa menjelaskan aturan yang dipakai sebelum menekan Periksa.", "Work through the practice together; ask students to name the rule before pressing Check.") },
      { tab: b("Analisis Kesalahan", "Error Analysis"), task: b("Naikkan simpangan acak σ dan amati bagaimana sebaran pengukuran berulang melebar.", "Increase the random deviation σ and watch the spread of repeated measurements grow.") },
    ],
    questions: [
      b("Mengapa mikrometer lebih teliti daripada jangka sorong?", "Why is a micrometer more precise than a vernier caliper?"),
      b("Apa beda antara akurasi dan presisi? Beri contoh dari simulasi.", "What is the difference between accuracy and precision? Give an example from the simulation."),
      b("Mengapa nol di depan bilangan desimal tidak termasuk angka penting?", "Why are leading zeros in a decimal not significant?"),
      b("Kapan hasil pengukuran berulang lebih dapat dipercaya daripada satu kali ukur?", "When is a set of repeated measurements more trustworthy than a single one?"),
    ],
    misconceptions: [
      { m: b("Semakin banyak angka di belakang koma, semakin akurat hasilnya.", "More decimal places always means a more accurate result."), c: b("Jumlah digit menunjukkan ketelitian alat, bukan kebenaran hasil. Hasil kalkulator harus dibulatkan sesuai angka penting.", "Digits reflect the instrument's precision, not correctness. Calculator results must be rounded to the right significant figures.") },
      { m: b("Kesalahan pengukuran berarti siswa melakukan kesalahan.", "Measurement error means the student made a mistake."), c: b("Setiap pengukuran memiliki ketidakpastian yang tidak bisa dihilangkan — hanya bisa diperkecil.", "Every measurement has unavoidable uncertainty — it can only be reduced.") },
    ],
  },
  vektor: {
    objectives: [
      b("Membedakan besaran skalar dan vektor.", "Distinguish scalar and vector quantities."),
      b("Menjumlahkan vektor dengan metode segitiga, jajargenjang, dan komponen.", "Add vectors with the triangle, parallelogram and component methods."),
      b("Menguraikan vektor menjadi komponen x dan y.", "Resolve a vector into x and y components."),
      b("Menghitung perkalian titik dan silang serta menafsirkan hasilnya.", "Calculate dot and cross products and interpret them."),
    ],
    activities: [
      { tab: b("Penjumlahan", "Addition"), task: b("Atur sudut antara A dan B ke 0°, 90°, dan 180°. Catat resultan terbesar dan terkecil.", "Set the angle between A and B to 0°, 90° and 180°. Record the largest and smallest resultant.") },
      { tab: b("Penguraian", "Components"), task: b("Putar vektor melalui keempat kuadran dan amati tanda komponen x dan y.", "Rotate the vector through all four quadrants and watch the signs of the x and y components.") },
      { tab: b("Perkalian", "Products"), task: b("Atur komponen agar A · B = 0 (mis. A = 3î+4ĵ, B = 4î−3ĵ) dan agar |A × B| = 0 (B kelipatan A).", "Set the components so that A · B = 0 (e.g. A = 3î+4ĵ, B = 4î−3ĵ) and so that |A × B| = 0 (B a multiple of A).") },
    ],
    questions: [
      b("Mengapa 3 N + 4 N tidak selalu menghasilkan 7 N?", "Why doesn't 3 N + 4 N always equal 7 N?"),
      b("Bagaimana pilot pesawat memperhitungkan angin samping?", "How does a pilot account for a crosswind?"),
      b("Apa arti fisis jika perkalian titik dua vektor bernilai nol?", "What does a zero dot product mean physically?"),
      b("Dapatkah resultan dua vektor lebih kecil dari salah satu vektornya?", "Can the resultant of two vectors be smaller than either vector?"),
    ],
    misconceptions: [
      { m: b("Besar resultan selalu sama dengan jumlah besar kedua vektor.", "The resultant's magnitude always equals the sum of the magnitudes."), c: b("Hanya berlaku jika kedua vektor searah. Tunjukkan dengan mengubah sudut di tab Penjumlahan.", "Only true when they point the same way. Show it by changing the angle on the Addition tab.") },
      { m: b("Komponen vektor selalu positif.", "Vector components are always positive."), c: b("Komponen bisa negatif sesuai kuadran — amati di tab Penguraian.", "Components can be negative depending on the quadrant — see the Components tab.") },
    ],
  },
  "gerak-lurus": {
    objectives: [
      b("Membedakan GLB dan GLBB berdasarkan grafik x–t dan v–t.", "Distinguish uniform and uniformly accelerated motion from x–t and v–t graphs."),
      b("Menggunakan persamaan kinematika untuk menghitung posisi dan kecepatan.", "Use the kinematic equations to find position and velocity."),
      b("Menafsirkan kemiringan dan luas di bawah grafik.", "Interpret the slope of and area under a graph."),
      b("Menerapkan konsep pada gerak jatuh bebas.", "Apply the ideas to free fall."),
    ],
    activities: [
      { tab: b("GLB", "Uniform Motion"), task: b("Bandingkan grafik x–t untuk dua kecepatan berbeda. Apa yang berubah pada kemiringannya?", "Compare the x–t graphs for two different velocities. What changes about the slope?") },
      { tab: b("GLBB", "Uniform Acceleration"), task: b("Beri percepatan negatif dan cari kapan benda berhenti sesaat.", "Give a negative acceleration and find when the object momentarily stops.") },
      { tab: b("Grafik v-t", "v-t Graph"), task: b("Hitung luas trapesium secara manual, lalu cocokkan dengan nilai perpindahan di simulasi.", "Calculate the trapezium area by hand, then check it against the displacement in the simulation.") },
    ],
    questions: [
      b("Apa arti grafik x–t yang melengkung ke atas?", "What does an x–t graph that curves upward mean?"),
      b("Mengapa luas di bawah grafik v–t sama dengan perpindahan?", "Why is the area under a v–t graph equal to the displacement?"),
      b("Bisakah benda memiliki kecepatan nol tetapi percepatan tidak nol?", "Can an object have zero velocity but non-zero acceleration?"),
      b("Bagaimana jarak pengereman mobil berubah jika kecepatannya dua kali lipat?", "How does a car's braking distance change if its speed doubles?"),
    ],
    misconceptions: [
      { m: b("Percepatan negatif selalu berarti benda melambat.", "Negative acceleration always means slowing down."), c: b("Benda melambat jika percepatan berlawanan arah dengan kecepatan. Coba v₀ negatif dengan a negatif.", "An object slows when acceleration opposes velocity. Try a negative v₀ with a negative a.") },
      { m: b("Grafik v–t menunjukkan lintasan benda.", "A v–t graph shows the object's path."), c: b("Grafik menunjukkan perubahan kecepatan terhadap waktu, bukan bentuk lintasan.", "It shows how velocity changes with time, not the shape of the path.") },
    ],
  },
  "gerak-parabola": {
    objectives: [
      b("Menjelaskan gerak parabola sebagai gabungan GLB horizontal dan GLBB vertikal.", "Explain projectile motion as horizontal uniform motion plus vertical uniform acceleration."),
      b("Menghitung tinggi maksimum, waktu terbang, dan jangkauan.", "Calculate maximum height, time of flight and range."),
      b("Menemukan sudut yang menghasilkan jangkauan maksimum.", "Find the angle that gives the maximum range."),
      b("Membandingkan gerak proyektil pada gravitasi berbeda.", "Compare projectiles under different gravity."),
    ],
    activities: [
      { tab: b("Simulator", "Simulator"), task: b("Lempar dengan θ = 30° dan 60° pada v₀ sama. Bandingkan jangkauan dan tinggi maksimumnya.", "Launch at θ = 30° and 60° with the same v₀. Compare their range and maximum height.") },
      { tab: b("Grafik", "Graphs"), task: b("Amati bahwa vₓ tetap sementara vy berkurang linier — diskusikan alasannya.", "Notice vₓ stays constant while vy falls linearly — discuss why.") },
      { tab: b("Jangkauan vs Sudut", "Range vs Angle"), task: b("Minta siswa memprediksi sudut jangkauan maksimum sebelum melihat grafik.", "Have students predict the maximum-range angle before showing the graph.") },
    ],
    questions: [
      b("Mengapa di puncak lintasan kecepatan benda tidak nol?", "Why isn't the speed zero at the top of the path?"),
      b("Mengapa atlet lempar lembing tidak selalu melempar pada 45°?", "Why don't javelin throwers always launch at 45°?"),
      b("Apa yang terjadi pada jangkauan jika eksperimen dilakukan di Bulan?", "What happens to the range on the Moon?"),
      b("Bagaimana hambatan udara mengubah bentuk lintasan sebenarnya?", "How would air resistance change the real trajectory?"),
    ],
    misconceptions: [
      { m: b("Di titik tertinggi, kecepatan dan percepatan benda nol.", "At the highest point, velocity and acceleration are both zero."), c: b("Hanya vy yang nol; vₓ tetap, dan percepatan tetap g ke bawah.", "Only vy is zero; vₓ remains and the acceleration is still g downward.") },
      { m: b("Benda yang dilempar lebih cepat secara horizontal jatuh lebih lambat.", "A faster horizontal throw falls more slowly."), c: b("Waktu jatuh hanya bergantung pada gerak vertikal — kecepatan horizontal tidak memengaruhinya.", "Fall time depends only on vertical motion — horizontal speed does not affect it.") },
    ],
  },
  "hukum-newton": {
    objectives: [
      b("Menjelaskan inersia dan syarat kesetimbangan (ΣF = 0).", "Explain inertia and the equilibrium condition (ΣF = 0)."),
      b("Menggunakan ΣF = ma termasuk gaya gesek.", "Use ΣF = ma, including friction."),
      b("Mengidentifikasi pasangan aksi–reaksi dengan benar.", "Correctly identify action–reaction pairs."),
      b("Menggambar diagram gaya bebas.", "Draw free-body diagrams."),
    ],
    activities: [
      { tab: b("I Kelembaman", "I Inertia"), task: b("Seimbangkan keempat gaya hingga resultan nol, lalu ubah satu gaya dan amati statusnya.", "Balance all four forces to zero net force, then change one force and watch the status.") },
      { tab: b("II F = ma", "II F = ma"), task: b("Dengan μ = 0, gandakan gaya lalu gandakan massa. Bandingkan percepatan dalam kedua kasus. Lalu naikkan μ dan cari gaya terkecil yang membuat benda bergerak (F > μmg).", "With μ = 0, double the force, then double the mass. Compare the accelerations. Then raise μ and find the smallest force that makes the block move (F > μmg).") },
      { tab: b("III Aksi–Reaksi", "III Action–Reaction"), task: b("Buat massa A jauh lebih besar dari B. Mengapa gayanya sama tetapi percepatannya berbeda?", "Make mass A much larger than B. Why are the forces equal but the accelerations different?") },
    ],
    questions: [
      b("Mengapa penumpang terdorong ke depan saat bus mengerem mendadak?", "Why are passengers thrown forward when a bus brakes suddenly?"),
      b("Jika aksi dan reaksi sama besar, mengapa keduanya tidak saling meniadakan?", "If action and reaction are equal, why don't they cancel out?"),
      b("Bagaimana gesekan memengaruhi percepatan yang terbaca di simulasi?", "How does friction affect the acceleration in the simulation?"),
      b("Apa yang dirasakan seseorang di lift yang dipercepat ke atas?", "What does a person feel in a lift accelerating upward?"),
    ],
    misconceptions: [
      { m: b("Benda bergerak hanya jika ada gaya yang terus mendorongnya.", "An object only moves if a force keeps pushing it."), c: b("Tanpa gaya resultan, benda yang bergerak tetap bergerak lurus beraturan (Hukum I).", "With no net force, a moving object keeps moving at constant velocity (First Law).") },
      { m: b("Gaya berat dan gaya normal adalah pasangan aksi–reaksi.", "Weight and the normal force are an action–reaction pair."), c: b("Keduanya bekerja pada benda yang sama, jadi bukan pasangan aksi–reaksi.", "Both act on the same object, so they are not an action–reaction pair.") },
    ],
  },
  "dinamika-rotasi": {
    objectives: [
      b("Menghitung torsi τ = r·F·sin θ.", "Calculate torque τ = r·F·sin θ."),
      b("Membandingkan momen inersia berbagai bentuk benda.", "Compare the moments of inertia of different shapes."),
      b("Menerapkan syarat kesetimbangan rotasi Στ = 0.", "Apply the rotational equilibrium condition Στ = 0."),
      b("Menghubungkan besaran translasi dan rotasi.", "Link translational and rotational quantities."),
    ],
    activities: [
      { tab: b("Torsi", "Torque"), task: b("Pertahankan F, ubah sudut dari 0° ke 90°. Kapan torsi maksimum?", "Keep F fixed and change the angle from 0° to 90°. When is the torque greatest?") },
      { tab: b("Momen Inersia", "Moment of Inertia"), task: b("Bandingkan cincin dan cakram dengan massa dan jari-jari sama. Mana yang lebih sulit diputar?", "Compare a ring and a disc with the same mass and radius. Which is harder to spin?") },
      { tab: b("Kesetimbangan", "Equilibrium"), task: b("Tantang siswa menyeimbangkan batang dengan gaya berbeda sebelum melihat petunjuk posisi.", "Challenge students to balance the beam with unequal forces before revealing the hint.") },
    ],
    questions: [
      b("Mengapa gagang pintu dipasang jauh dari engsel?", "Why are door handles placed far from the hinges?"),
      b("Mengapa penari berputar lebih cepat saat menarik lengannya?", "Why does a dancer spin faster when pulling their arms in?"),
      b("Bagaimana jungkat-jungkit tetap seimbang dengan dua anak berbeda berat?", "How can a seesaw balance two children of different weights?"),
      b("Mengapa bola pejal menggelinding lebih cepat daripada cincin di bidang miring?", "Why does a solid ball roll down a slope faster than a ring?"),
    ],
    misconceptions: [
      { m: b("Torsi hanya bergantung pada besar gaya.", "Torque depends only on the size of the force."), c: b("Torsi juga bergantung pada jarak titik kerja gaya ke poros dan sudut gaya (lengan momen r sin θ).", "Torque also depends on how far from the pivot the force acts and on its angle (moment arm r sin θ).") },
      { m: b("Benda bermassa sama selalu memiliki momen inersia sama.", "Objects with the same mass have the same moment of inertia."), c: b("Distribusi massa terhadap sumbu yang menentukan — lihat tabel perbandingan.", "How the mass is distributed about the axis matters — see the comparison table.") },
    ],
  },
  "usaha-energi": {
    objectives: [
      b("Menghitung usaha W = F·Δx·cos θ.", "Calculate work W = F·Δx·cos θ."),
      b("Menjelaskan perubahan energi kinetik dan potensial.", "Explain changes between kinetic and potential energy."),
      b("Menerapkan hukum kekekalan energi mekanik.", "Apply conservation of mechanical energy."),
      b("Menganalisis energi yang hilang akibat gesekan dan efisiensi.", "Analyse energy lost to friction and efficiency."),
    ],
    activities: [
      { tab: b("Roller Coaster", "Roller Coaster"), task: b("Jalankan tanpa gesekan lalu dengan gesekan. Bandingkan pita energi di bawah lintasan: bagian mana yang muncul saat gesekan aktif?", "Run it without and then with friction. Compare the energy strip under the track: which part appears when friction is on?") },
      { tab: b("Bandul", "Pendulum"), task: b("Tekan ⏸ Jeda saat bandul di titik terendah dan di titik tertinggi; minta siswa menyebut bentuk energi yang dominan.", "Press ⏸ Pause when the pendulum is at its lowest and at its highest point; ask students which form of energy dominates.") },
      { tab: b("Gesekan & Energi", "Friction & Energy"), task: b("Cari koefisien gesek yang membuat benda hampir tidak bergerak di akhir lintasan.", "Find the friction coefficient that almost stops the object by the end of the path.") },
    ],
    questions: [
      b("Mengapa usaha bernilai nol saat membawa tas berjalan mendatar?", "Why is the work zero when carrying a bag horizontally?"),
      b("Ke mana perginya energi mekanik ketika ada gesekan?", "Where does mechanical energy go when there is friction?"),
      b("Mengapa bukit pertama roller coaster harus paling tinggi?", "Why must a roller coaster's first hill be the highest?"),
      b("Bagaimana pembangkit listrik tenaga air memanfaatkan perubahan energi?", "How does a hydroelectric plant use energy changes?"),
    ],
    misconceptions: [
      { m: b("Energi bisa hilang begitu saja.", "Energy can simply disappear."), c: b("Energi berubah bentuk (misalnya menjadi panas), total energi tetap kekal.", "Energy changes form (e.g. to heat); the total is conserved.") },
      { m: b("Setiap gaya pasti melakukan usaha.", "Every force does work."), c: b("Gaya yang tegak lurus perpindahan tidak melakukan usaha (cos 90° = 0).", "A force perpendicular to the displacement does no work (cos 90° = 0).") },
    ],
  },
  "momentum-impuls": {
    objectives: [
      b("Menghitung momentum dan impuls.", "Calculate momentum and impulse."),
      b("Menerapkan hukum kekekalan momentum pada tumbukan.", "Apply conservation of momentum to collisions."),
      b("Membedakan tumbukan lenting sempurna, lenting sebagian, dan tidak lenting sama sekali.", "Distinguish perfectly elastic, partially elastic and perfectly inelastic collisions."),
      b("Menjelaskan fungsi airbag dan helm dengan konsep impuls.", "Explain airbags and helmets using impulse."),
    ],
    activities: [
      { tab: b("Tumbukan 1D", "1D Collisions"), task: b("Jalankan ketiga jenis tumbukan dengan massa sama. Catat energi kinetik sebelum dan sesudah.", "Run all three collision types with equal masses. Record kinetic energy before and after.") },
      { tab: b("Impuls", "Impulse"), task: b("Jaga impuls tetap, perpanjang Δt, dan amati gaya rata-rata yang dibutuhkan.", "Keep the impulse fixed, lengthen Δt and watch the average force needed.") },
      { tab: b("Referensi", "Reference"), task: b("Gunakan contoh soal sebagai latihan terbimbing sebelum kuis.", "Use the worked examples as guided practice before the quiz.") },
    ],
    questions: [
      b("Mengapa senapan terdorong ke belakang saat menembak?", "Why does a rifle recoil when fired?"),
      b("Mengapa matras lompat tinggi lebih aman daripada lantai keras?", "Why is a high-jump mat safer than a hard floor?"),
      b("Apakah momentum tetap kekal jika energi kinetik berkurang?", "Is momentum still conserved if kinetic energy decreases?"),
      b("Apa yang terjadi ketika dua bola biliar identik bertumbukan lurus?", "What happens when two identical billiard balls collide head-on?"),
    ],
    misconceptions: [
      { m: b("Pada semua tumbukan, energi kinetik kekal.", "Kinetic energy is conserved in every collision."), c: b("Hanya pada tumbukan lenting sempurna; momentum selalu kekal pada sistem terisolasi.", "Only in perfectly elastic collisions; momentum is always conserved in an isolated system.") },
      { m: b("Benda berat selalu memiliki momentum lebih besar.", "Heavier objects always have more momentum."), c: b("Momentum bergantung pada massa DAN kecepatan.", "Momentum depends on mass AND velocity.") },
    ],
  },
  "getaran-harmonis": {
    objectives: [
      b("Mendeskripsikan getaran harmonis dengan amplitudo, periode, dan frekuensi.", "Describe SHM using amplitude, period and frequency."),
      b("Menghitung periode pegas–massa dan bandul sederhana.", "Calculate the period of a mass–spring system and a simple pendulum."),
      b("Menafsirkan grafik x(t), v(t), dan a(t) beserta fasenya.", "Interpret x(t), v(t) and a(t) graphs and their phases."),
      b("Menjelaskan perubahan energi dalam getaran.", "Explain energy changes during oscillation."),
    ],
    activities: [
      { tab: b("Pegas–Massa", "Mass–Spring"), task: b("Ubah amplitudo saat simulasi berjalan. Apakah periodenya berubah?", "Change the amplitude while it runs. Does the period change?") },
      { tab: b("Bandul", "Pendulum"), task: b("Ganti gravitasi ke nilai Bulan (1.6 m/s²) dan bandingkan periodenya.", "Set gravity to the Moon's value (1.6 m/s²) and compare the period.") },
      { tab: b("Grafik x(t)", "x(t) Graphs"), task: b("Bandingkan posisi puncak ketiga grafik untuk menunjukkan beda fase 90°.", "Compare the peaks of the three graphs to show the 90° phase shifts.") },
    ],
    questions: [
      b("Mengapa periode bandul tidak bergantung pada massa beban?", "Why doesn't a pendulum's period depend on the bob's mass?"),
      b("Di mana kecepatan maksimum dan di mana percepatan maksimum?", "Where is the speed greatest, and where is the acceleration greatest?"),
      b("Bagaimana prinsip resonansi menjelaskan runtuhnya jembatan?", "How can resonance explain a bridge collapse?"),
      b("Mengapa jam bandul bisa tidak tepat di dataran tinggi?", "Why might a pendulum clock run wrong at high altitude?"),
    ],
    misconceptions: [
      { m: b("Simpangan lebih besar membuat periode lebih lama.", "A bigger amplitude makes the period longer."), c: b("Untuk getaran harmonis, periode tidak bergantung pada amplitudo.", "In SHM the period does not depend on the amplitude.") },
      { m: b("Di titik setimbang percepatan maksimum.", "Acceleration is greatest at equilibrium."), c: b("Di titik setimbang percepatan nol; percepatan maksimum di simpangan terjauh.", "At equilibrium acceleration is zero; it is greatest at maximum displacement.") },
    ],
  },
  gelombang: {
    objectives: [
      b("Membedakan gelombang transversal dan longitudinal.", "Distinguish transverse and longitudinal waves."),
      b("Menggunakan v = f·λ.", "Use v = f·λ."),
      b("Menjelaskan superposisi, interferensi, dan gelombang stasioner.", "Explain superposition, interference and standing waves."),
      b("Menerapkan efek Doppler dan taraf intensitas bunyi.", "Apply the Doppler effect and sound intensity level."),
    ],
    activities: [
      { tab: b("Generator Gelombang", "Wave Generator"), task: b("Ubah frekuensi dan λ; minta siswa memprediksi perubahan cepat rambat.", "Change the frequency and λ; ask students to predict the wave speed.") },
      { tab: b("Interferensi", "Interference"), task: b("Atur beda fase 0° dan 180°, lalu buat f₁ ≠ f₂ untuk memperlihatkan pelayangan.", "Set phase differences of 0° and 180°, then make f₁ ≠ f₂ to show beats.") },
      { tab: b("Efek Doppler", "Doppler Effect"), task: b("Bandingkan sumber yang mendekat dan menjauh dengan kecepatan sama.", "Compare a source approaching and receding at the same speed.") },
    ],
    questions: [
      b("Mengapa suara sirene ambulans terdengar berubah saat melintas?", "Why does an ambulance siren change pitch as it passes?"),
      b("Mengapa gitar menghasilkan nada berbeda saat senar ditekan?", "Why does a guitar play different notes when you press a string?"),
      b("Apa yang terjadi pada intensitas bunyi jika jarak dilipatduakan?", "What happens to sound intensity when the distance doubles?"),
      b("Mengapa headphone peredam bising dapat bekerja?", "How do noise-cancelling headphones work?"),
    ],
    misconceptions: [
      { m: b("Gelombang memindahkan materi dari satu tempat ke tempat lain.", "Waves carry matter from place to place."), c: b("Gelombang memindahkan energi; partikel medium hanya bergetar di sekitar posisinya.", "Waves transfer energy; particles of the medium only oscillate about their positions.") },
      { m: b("Frekuensi lebih tinggi berarti gelombang merambat lebih cepat.", "Higher frequency means the wave travels faster."), c: b("Cepat rambat ditentukan medium; frekuensi lebih tinggi membuat λ lebih pendek.", "Wave speed is set by the medium; higher frequency gives a shorter λ.") },
    ],
  },
  optik: {
    objectives: [
      b("Menerapkan hukum pemantulan dan hukum Snell.", "Apply the law of reflection and Snell's law."),
      b("Menentukan sifat bayangan pada cermin dan lensa.", "Determine the nature of images in mirrors and lenses."),
      b("Menjelaskan pemantulan total dan dispersi.", "Explain total internal reflection and dispersion."),
      b("Menghitung kekuatan lensa kacamata dan perbesaran alat optik.", "Calculate spectacle lens power and the magnification of optical instruments."),
    ],
    activities: [
      { tab: b("Pembiasan & TIR", "Refraction & TIR"), task: b("Naikkan sudut datang hingga terjadi pemantulan total; catat sudut kritisnya.", "Increase the angle of incidence until TIR occurs; record the critical angle.") },
      { tab: b("Cermin / Lensa", "Mirrors / Lenses"), task: b("Geser benda melewati F dan 2F. Isi tabel sifat bayangan bersama siswa, termasuk ruang benda dan ruang bayangan (dalil Esbach).", "Move the object past F and 2F. Fill in the image-nature table together, including the object and image regions (Esbach's rule).") },
      { tab: b("Mata & Cacat", "The Eye & Defects"), task: b("Hitung kekuatan lensa untuk titik jauh 2 m, lalu cek dengan kalkulator.", "Calculate the lens power for a 2 m far point, then check with the calculator.") },
    ],
    questions: [
      b("Mengapa sedotan tampak patah di dalam gelas air?", "Why does a straw look bent in a glass of water?"),
      b("Mengapa spion mobil memakai cermin cembung?", "Why do car wing mirrors use convex mirrors?"),
      b("Bagaimana serat optik membawa data internet?", "How do optical fibres carry internet data?"),
      b("Mengapa pelangi selalu muncul berlawanan arah dengan Matahari?", "Why does a rainbow always appear opposite the Sun?"),
    ],
    misconceptions: [
      { m: b("Bayangan maya tidak bisa dilihat.", "Virtual images cannot be seen."), c: b("Bayangan maya dapat dilihat mata (misalnya di cermin), tetapi tidak dapat ditangkap layar.", "Virtual images can be seen (e.g. in a mirror) but cannot be projected on a screen.") },
      { m: b("Cahaya selalu membelok saat masuk medium lain.", "Light always bends when entering another medium."), c: b("Cahaya yang datang tegak lurus bidang batas tidak dibelokkan.", "Light hitting the boundary along the normal is not bent.") },
    ],
  },
  "listrik-statis": {
    objectives: [
      b("Menghitung gaya Coulomb antara dua muatan.", "Calculate the Coulomb force between two charges."),
      b("Menggambarkan medan listrik di sekitar muatan.", "Sketch the electric field around charges."),
      b("Membedakan medan listrik (vektor) dan potensial (skalar).", "Distinguish electric field (vector) from potential (scalar)."),
      b("Menjelaskan energi potensial listrik sistem muatan.", "Explain the electric potential energy of a system of charges."),
    ],
    activities: [
      { tab: b("Hukum Coulomb", "Coulomb's Law"), task: b("Gandakan jarak lalu gandakan salah satu muatan. Bandingkan perubahan gayanya.", "Double the distance, then double one charge. Compare how the force changes.") },
      { tab: b("Medan Listrik", "Electric Field"), task: b("Bandingkan peta medan untuk muatan sejenis dan berlawanan.", "Compare the field maps for like and unlike charges.") },
      { tab: b("Potensial Listrik", "Electric Potential"), task: b("Gerakkan titik uji menjauh dan amati V turun sebanding 1/r, sedangkan E sebanding 1/r².", "Move the test point away and see V fall as 1/r while E falls as 1/r².") },
    ],
    questions: [
      b("Mengapa rambut berdiri setelah menyentuh generator Van de Graaff?", "Why does hair stand up after touching a Van de Graaff generator?"),
      b("Mengapa garis medan listrik tidak pernah berpotongan?", "Why do electric field lines never cross?"),
      b("Bagaimana penangkal petir melindungi gedung?", "How does a lightning rod protect a building?"),
      b("Apa yang terjadi pada gaya jika jarak menjadi tiga kali?", "What happens to the force if the distance triples?"),
    ],
    misconceptions: [
      { m: b("Muatan yang lebih besar memberi gaya lebih besar pada muatan kecil.", "A larger charge exerts a bigger force on a smaller one."), c: b("Gaya pada kedua muatan sama besar dan berlawanan arah (Hukum III Newton).", "Both charges feel equal and opposite forces (Newton's third law).") },
      { m: b("Potensial nol berarti medan juga nol.", "Zero potential means zero field."), c: b("Di tengah dua muatan berlawanan sama besar, V = 0 tetapi E tidak nol.", "Midway between equal and opposite charges, V = 0 but E is not zero.") },
    ],
  },
  "energi-terbarukan": {
    objectives: [
      b("Mengidentifikasi sumber energi terbarukan dan rantai konversinya.", "Identify renewable sources and their conversion chains."),
      b("Menghitung efisiensi total sistem bertahap.", "Calculate the overall efficiency of a multi-stage system."),
      b("Menganalisis daya panel surya, turbin angin, dan PLTA.", "Analyse the power of solar panels, wind turbines and hydro plants."),
      b("Mengevaluasi potensi dan tantangan energi terbarukan di Indonesia.", "Evaluate the potential and challenges of renewables in Indonesia."),
    ],
    activities: [
      { tab: b("Rantai Konversi", "Conversion Chain"), task: b("Pilih tiap sumber untuk melihat tahap konversinya, lalu atur η₁, η₂, η₃ dan hitung efisiensi totalnya.", "Select each source to see its conversion stages, then set η₁, η₂, η₃ and work out the overall efficiency.") },
      { tab: b("Angin", "Wind"), task: b("Gandakan kecepatan angin dan tunjukkan daya naik 8 kali (P ∝ v³).", "Double the wind speed and show the power rises 8× (P ∝ v³).") },
      { tab: b("Analisis Biaya", "Cost Analysis"), task: b("Diskusikan berapa tahun panel surya atap balik modal di daerah siswa.", "Discuss how many years rooftop solar takes to pay back in the students' area.") },
    ],
    questions: [
      b("Mengapa Indonesia sangat cocok untuk panas bumi?", "Why is Indonesia so well suited to geothermal energy?"),
      b("Mengapa energi surya membutuhkan sistem penyimpanan?", "Why does solar power need storage?"),
      b("Apakah energi terbarukan benar-benar bebas emisi? Jelaskan.", "Is renewable energy truly emission-free? Explain."),
      b("Sumber energi apa yang paling cocok untuk daerah tempat tinggalmu?", "Which energy source suits your region best?"),
    ],
    misconceptions: [
      { m: b("Panel surya mengubah semua cahaya menjadi listrik.", "Solar panels turn all of the light into electricity."), c: b("Efisiensi panel komersial hanya sekitar 15–22%; sisanya menjadi panas atau dipantulkan.", "Commercial panels are only ~15–22% efficient; the rest becomes heat or is reflected.") },
      { m: b("Energi terbarukan selalu tersedia kapan saja.", "Renewable energy is always available."), c: b("Surya dan angin bersifat intermiten — lihat simulator penyimpanan 24 jam.", "Solar and wind are intermittent — see the 24-hour storage simulator.") },
    ],
  },
  "pemanasan-global": {
    objectives: [
      b("Menjelaskan efek rumah kaca sebagai penyerapan dan pemancaran ulang radiasi inframerah.", "Explain the greenhouse effect as the absorption and re-emission of infrared radiation."),
      b("Pengayaan: menghitung suhu efektif Bumi dari neraca energi dan hukum Stefan–Boltzmann.", "Enrichment: calculate Earth's effective temperature from the energy balance and the Stefan–Boltzmann law."),
      b("Menghubungkan kenaikan CO₂ dengan gaya radiatif dan perubahan suhu.", "Relate rising CO₂ to radiative forcing and temperature change."),
      b("Membedakan upaya mitigasi dan adaptasi, dengan contoh di Indonesia.", "Tell mitigation from adaptation, with examples from Indonesia."),
    ],
    activities: [
      { tab: b("Efek Rumah Kaca", "Greenhouse Effect"), task: b("Bandingkan tombol Pra-industri, Saat ini, dan 2× pra-industri. Minta siswa mencatat suhu dan ΔF untuk tiap keadaan.", "Compare the Pre-industrial, Today and 2× buttons. Have students record the temperature and ΔF for each.") },
      { tab: b("Neraca Energi (Pengayaan)", "Energy Balance (Enrichment)"), task: b("Opsional, di luar capaian Fase E. Mulai dari ε = 0, lalu naikkan. Diskusikan: di model ini ε menyatakan seberapa banyak inframerah dari permukaan yang diserap atmosfer, jadi makin besar ε, makin hangat Tₛ.", "Optional, beyond Phase E. Start at ε = 0 and raise it. Discuss: in this model ε represents how much of the surface's infrared the atmosphere absorbs, so the larger ε, the warmer Tₛ.") },
      { tab: b("CO₂ & Suhu", "CO₂ & Temperature"), task: b("Tunjukkan bahwa setiap penggandaan CO₂ menambah pemanasan yang hampir sama (hubungan logaritmik).", "Show that each doubling of CO₂ adds almost the same warming (a logarithmic relationship).") },
      { tab: b("Dampak & Solusi", "Impacts & Solutions"), task: b("Diskusi kelompok: pilih satu dampak di daerah kalian dan usulkan satu mitigasi serta satu adaptasi.", "Group discussion: pick one local impact and propose one mitigation and one adaptation step.") },
    ],
    questions: [
      b("Mengapa cahaya Matahari bisa menembus atmosfer, tetapi inframerah dari Bumi sebagian tertahan?", "Why can sunlight pass through the atmosphere while some of Earth's infrared is held back?"),
      b("Apa yang terjadi pada suhu Bumi jika albedo naik karena lebih banyak awan atau es?", "What happens to Earth's temperature if the albedo rises because of more cloud or ice?"),
      b("Mengapa pemanasan yang terukur sekarang lebih kecil daripada suhu setimbang dalam model?", "Why is the warming measured today smaller than the model's equilibrium temperature?"),
      b("Sebutkan satu kebiasaan di sekolah yang dapat mengurangi emisi CO₂.", "Name one habit at school that could cut CO₂ emissions."),
    ],
    misconceptions: [
      { m: b("Efek rumah kaca itu selalu buruk.", "The greenhouse effect is always bad."), c: b("Tanpa efek rumah kaca alami, Bumi sekitar −18 °C. Masalahnya adalah penambahan gas rumah kaca oleh manusia yang memperkuat efek tersebut.", "Without the natural greenhouse effect Earth would be about −18 °C. The problem is the extra greenhouse gas humans add, which strengthens it.") },
      { m: b("Pemanasan global disebabkan oleh lubang ozon.", "Global warming is caused by the ozone hole."), c: b("Lubang ozon berkaitan dengan radiasi ultraviolet; pemanasan global berkaitan dengan gas yang menyerap inframerah. Keduanya masalah berbeda.", "The ozone hole concerns ultraviolet radiation; global warming concerns gases that absorb infrared. They are separate problems.") },
    ],
  },
};
