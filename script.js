// ======================================
// STUDY HUB - MAIN JAVASCRIPT
// ======================================

// MOBILE MENU
function toggleMenu() {
    const menu = document.getElementById('menu');
    if (menu) menu.classList.toggle('open');
}

document.addEventListener('click', function(e) {
    const menu = document.getElementById('menu');
    const btn = document.querySelector('.menu-btn');

    if (menu && !menu.contains(e.target) &&
        btn && !btn.contains(e.target)) {
        menu.classList.remove('open');
    }
});


// WEBSITE SEARCH
function searchSite() {
    const box = document.getElementById('siteSearch');
    if (!box) return;

    const q = box.value.trim().toLowerCase();

    if (!q) {
        alert('Please type what you want to find.');
        return;
    }

    const routes = [
        ['class 10', 'class10.html'],
        ['10', 'class10.html'],
        ['class 12', 'class12.html'],
        ['12', 'class12.html'],
        ['b.tech', 'btech.html'],
        ['btech', 'btech.html'],
        ['about', 'about.html'],
        ['help', 'help.html'],
        ['contact', 'contact.html'],
        ['ai', 'ai.html'],
        ['assistant', 'ai.html']
    ];

    const found = routes.find(x => q.includes(x[0]));

    if (found) {
        location.href = found[1];
    } else {
        alert('This search will work across uploaded PDFs after the material library is added.');
    }
}


// ======================================
// FIREBASE CONNECTION
// ======================================

async function initializeStudyHub() {

    const firebaseConfig = {
        apiKey: "AIzaSyBMKwGPZDdkHq9P9RiVOQmnTwpN7T50MKU",
        authDomain: "study-hub-400c7.firebaseapp.com",
        projectId: "study-hub-400c7",
        storageBucket: "study-hub-400c7.firebasestorage.app",
        messagingSenderId: "69116146873",
        appId: "1:69116146873:web:08cd26110e7fb5a2e31768",
        measurementId: "G-Z5DCSRBYED"
    };

    try {

        const { initializeApp } =
            await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js");

        const {
            getAuth,
            GoogleAuthProvider,
            signInWithPopup,
            signOut,
            onAuthStateChanged
        } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js");

        const {
            getFirestore,
            collection,
            doc,
            setDoc,
            onSnapshot,
            serverTimestamp
        } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");


        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const db = getFirestore(app);

        const provider = new GoogleAuthProvider();


        // HTML ELEMENTS
        const loginArea = document.getElementById('loginArea');
        const userArea = document.getElementById('userArea');

        const googleLogin = document.getElementById('googleLogin');
        const logoutBtn = document.getElementById('logoutBtn');

        const userName = document.getElementById('userName');
        const userPhoto = document.getElementById('userPhoto');

        const starButtons =
            document.querySelectorAll('#starRating button');

        const ratingText = document.getElementById('ratingText');
        const reviewText = document.getElementById('reviewText');

        const submitReview = document.getElementById('submitReview');
        const reviewMessage = document.getElementById('reviewMessage');

        const averageRating = document.getElementById('averageRating');
        const totalReviews = document.getElementById('totalReviews');
        const reviewsList = document.getElementById('reviewsList');


        let currentUser = null;
        let selectedRating = 0;
        let existingReview = false;


        // GOOGLE LOGIN
        googleLogin.addEventListener('click', async function() {

            googleLogin.disabled = true;
            googleLogin.textContent = 'Connecting...';

            try {
                await signInWithPopup(auth, provider);
            } catch (error) {
                console.error(error);

                reviewMessage.textContent =
                    'Login failed: ' + error.message;

            } finally {
                googleLogin.disabled = false;
                googleLogin.textContent = '🔐 Continue with Google';
            }

        });


        // LOGOUT
        logoutBtn.addEventListener('click', async function() {

            try {
                await signOut(auth);
                selectedRating = 0;
                updateStars();

            } catch (error) {
                alert(error.message);
            }

        });


        // STAR RATING
        function updateStars() {

            starButtons.forEach(button => {

                const value = Number(button.dataset.rating);

                button.textContent =
                    value <= selectedRating ? '★' : '☆';

            });

            ratingText.textContent =
                selectedRating
                    ? selectedRating + ' out of 5 stars selected'
                    : 'Select 1 to 5 stars';

        }


        starButtons.forEach(button => {

            button.addEventListener('click', function() {

                selectedRating = Number(this.dataset.rating);
                updateStars();

            });

        });


        // AUTHENTICATION STATE
        onAuthStateChanged(auth, async function(user) {

            currentUser = user;

            if (user) {

                loginArea.hidden = true;
                userArea.hidden = false;

                userName.textContent = user.displayName || 'Student';

                userPhoto.src =
                    user.photoURL || '';

                const userDoc = doc(db, 'ratings', user.uid);

                try {

                    const { getDoc } =
                        await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");

                    const snap = await getDoc(userDoc);

                    if (snap.exists()) {

                        const data = snap.data();

                        selectedRating = data.rating || 0;
                        reviewText.value = data.review || '';

                        existingReview = true;

                    } else {

                        selectedRating = 0;
                        reviewText.value = '';

                        existingReview = false;

                    }

                    updateStars();

                } catch (error) {
                    console.error(error);
                }

            } else {

                loginArea.hidden = false;
                userArea.hidden = true;

                selectedRating = 0;
                reviewText.value = '';

                updateStars();

            }

        });


        // SUBMIT OR UPDATE REVIEW
        submitReview.addEventListener('click', async function() {

            if (!currentUser) {
                reviewMessage.textContent = 'Please login first.';
                return;
            }

            const review = reviewText.value.trim();

            if (selectedRating < 1 || selectedRating > 5) {
                reviewMessage.textContent =
                    'Please select a star rating.';
                return;
            }

            if (review.length < 3) {
                reviewMessage.textContent =
                    'Please write at least 3 characters.';
                return;
            }

            submitReview.disabled = true;

            try {

                const ratingRef = doc(
                    db,
                    'ratings',
                    currentUser.uid
                );

                await setDoc(ratingRef, {

                    uid: currentUser.uid,

                    name: currentUser.displayName || 'Student',

                    photo: currentUser.photoURL || '',

                    rating: selectedRating,

                    review: review,

                    updatedAt: serverTimestamp()

                });

                existingReview = true;

                reviewMessage.textContent =
                    'Your review has been saved successfully! ⭐';

            } catch (error) {

                console.error(error);

                reviewMessage.textContent =
                    'Unable to save review: ' + error.message;

            } finally {

                submitReview.disabled = false;

            }

        });


        // REAL-TIME REVIEWS
        const ratingsRef = collection(db, 'ratings');

        onSnapshot(ratingsRef, function(snapshot) {

            let total = 0;
            let count = 0;
            const reviews = [];

            snapshot.forEach(document => {

                const data = document.data();

                if (
                    Number.isInteger(data.rating) &&
                    data.rating >= 1 &&
                    data.rating <= 5
                ) {

                    total += data.rating;
                    count++;

                    reviews.push({
                        ...data,
                        id: document.id
                    });

                }

            });


            // AVERAGE RATING
            averageRating.textContent =
                count ? (total / count).toFixed(1) : '0.0';

            totalReviews.textContent = count;


            // SORT REVIEWS
            reviews.sort((a, b) => {

                const timeA = a.updatedAt?.toMillis?.() || 0;
                const timeB = b.updatedAt?.toMillis?.() || 0;

                return timeB - timeA;

            });


            // DISPLAY REVIEWS
            reviewsList.replaceChildren();

            if (reviews.length === 0) {

                reviewsList.textContent =
                    'No reviews yet. Be the first to review!';

                return;

            }

            reviews.forEach(data => {

                const card = document.createElement('div');
                card.className = 'student-review';

                const name = document.createElement('h3');
                name.textContent = data.name || 'Student';

                const stars = document.createElement('div');
                stars.className = 'review-stars';

                stars.textContent =
                    '★'.repeat(data.rating) +
                    '☆'.repeat(5 - data.rating);

                const message = document.createElement('p');
                message.textContent = data.review || '';

                card.append(name, stars, message);

                reviewsList.appendChild(card);

            });

        }, function(error) {

            console.error(error);

            reviewsList.textContent =
                'Unable to load reviews. Please try again later.';

        });


    } catch (error) {

        console.error('Firebase initialization error:', error);

        const message = document.getElementById('reviewMessage');

        if (message) {
            message.textContent =
                'Firebase connection error. Please check configuration.';
        }

    }

}


// START FIREBASE
initializeStudyHub();
