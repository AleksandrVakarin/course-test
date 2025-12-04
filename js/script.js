// Course Catalog Application
class CourseCatalog {
    constructor() {
        // DOM elements
        this.coursesGrid = document.getElementById('coursesGrid');
        this.categoryButtons = document.querySelectorAll('.category');
        this.searchInput = document.querySelector('.search__input');
        this.loadMoreBtn = document.getElementById('loadMoreBtn');
        
        // State
        this.state = {
            currentCategory: 'all',
            currentSearchQuery: '',
            displayedCourses: 6,
            allCourses: []
        };
        
        // Initialize
        this.init();
    }
    
    async init() {
        // Load courses data
        await this.loadCourses();
        
        // Render initial courses
        this.renderCourses();
        
        // Add event listeners
        this.addEventListeners();
    }
    
    async loadCourses() {
        try {
            const response = await fetch('data.json');
            const data = await response.json();
            this.state.allCourses = data.courses;
        } catch (error) {
            console.error('Error loading courses:', error);
            // Fallback to empty array if data.json fails
            this.state.allCourses = [];
        }
    }
    
    getFilteredCourses() {
        return this.state.allCourses.filter(course => {
            const matchesCategory = this.state.currentCategory === 'all' || 
                                   course.category === this.state.currentCategory;
            
            const matchesSearch = course.title.toLowerCase().includes(this.state.currentSearchQuery.toLowerCase()) ||
                                 course.instructor.toLowerCase().includes(this.state.currentSearchQuery.toLowerCase());
            
            return matchesCategory && matchesSearch;
        });
    }
    
    getCategoryDisplayName(category) {
        const categoryNames = {
            marketing: "Marketing",
            management: "Management",
            hr: "HR & Recruting",
            design: "Design",
            development: "Development"
        };
        
        return categoryNames[category] || category;
    }
    
    createCourseCard(course) {
        return `
            <div class="course-card" data-category="${course.category}">
                <img src="${course.image}" alt="${course.title}" class="course-card__image">
                <div class="course-card__content">
                    <div class="course-card__category course-card__category--${course.category}">
                        ${this.getCategoryDisplayName(course.category)}
                    </div>
                    <h3 class="course-card__title">${course.title}</h3>
                    <div class="course-card__footer">
                        <div class="course-card__price">${course.price}</div>
                        <div class="course-card__instructor">${course.instructor}</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    renderCourses() {
        const filteredCourses = this.getFilteredCourses();
        const coursesToShow = filteredCourses.slice(0, this.state.displayedCourses);
        
        // Clear the grid
        this.coursesGrid.innerHTML = '';
        
        // Show no results message if no courses found
        if (filteredCourses.length === 0) {
            this.coursesGrid.innerHTML = `
                <div class="no-results">
                    <h3 class="no-results__title">No courses found</h3>
                    <p class="no-results__text">Try adjusting your search or filter to find what you're looking for.</p>
                </div>
            `;
            this.loadMoreBtn.style.display = 'none';
            return;
        }
        
        // Add courses to grid
        coursesToShow.forEach(course => {
            this.coursesGrid.innerHTML += this.createCourseCard(course);
        });
        
        // Show/hide load more button
        if (this.state.displayedCourses >= filteredCourses.length) {
            this.loadMoreBtn.style.display = 'none';
        } else {
            this.loadMoreBtn.style.display = 'inline-flex';
        }
    }
    
    handleCategoryClick(e) {
        // Remove active class from all buttons
        this.categoryButtons.forEach(btn => btn.classList.remove('category--active'));
        
        // Add active class to clicked button
        e.target.classList.add('category--active');
        
        // Update current category
        this.state.currentCategory = e.target.getAttribute('data-category');
        
        // Reset displayed courses count
        this.state.displayedCourses = 6;
        
        // Re-render courses
        this.renderCourses();
    }
    
    handleSearchInput(e) {
        this.state.currentSearchQuery = e.target.value;
        
        // Reset displayed courses count
        this.state.displayedCourses = 6;
        
        // Debounce the search to improve performance
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.renderCourses();
        }, 300);
    }
    
    handleLoadMore() {
        this.state.displayedCourses += 3;
        this.renderCourses();
    }
    
    addEventListeners() {
        // Category buttons
        this.categoryButtons.forEach(button => {
            button.addEventListener('click', (e) => this.handleCategoryClick(e));
        });
        
        // Search input
        this.searchInput.addEventListener('input', (e) => this.handleSearchInput(e));
        
        // Load more button
        this.loadMoreBtn.addEventListener('click', () => this.handleLoadMore());
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CourseCatalog();
});