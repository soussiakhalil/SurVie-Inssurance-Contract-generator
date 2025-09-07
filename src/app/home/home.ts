import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FirebaseInitService } from '../services/firebase-init.service';
import { FirebaseFormService } from '../services/firebase-form.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home implements AfterViewInit, OnDestroy {
  private intersectionObserver!: IntersectionObserver;

  // FAQ data
  faqs = [
    {
      question: 'Will SureVie be around to pay my claim?',
      answer: 'Our policies are backed by highly rated insurers with strong financial stability. We are committed to being here for you and your family when you need us most.',
      isOpen: false
    },
    {
      question: 'Money back guarantee?',
      answer: 'Yes! If you\'re not completely satisfied with your policy, cancel within the first 30 days for a full refund. After that, you can cancel anytime without cancellation fees.',
      isOpen: false
    },
    {
      question: 'Is SureVie 100% digital?',
      answer: 'We offer a streamlined digital experience for most applications. For coverage up to $2 million, our process is completely digital with no medical exams required.',
      isOpen: false
    },
    {
      question: 'Why term life insurance vs whole life insurance?',
      answer: 'Term insurance provides affordable protection during the years your family depends on you most. It\'s typically more cost-effective than whole life insurance, allowing you to get more coverage for less.',
      isOpen: false
    },
    {
      question: 'How much life insurance do I need?',
      answer: '10x your annual salary is a good starting point. Consider your mortgage, debts, children\'s education costs, and your family\'s ongoing expenses. Use our coverage calculator for a personalized recommendation.',
      isOpen: false
    },
    {
      question: 'Who can I talk to if I need help?',
      answer: 'Our expert customer service team is available to help you understand your options and find the right policy. Contact us anytime for personalized assistance.',
      isOpen: false
    }
  ];

  // Statistics
  stats = [
    { value: '$50B+', label: 'Coverage Provided' },
    { value: '100K+', label: 'Families Protected' },
    { value: '4.9/5', label: 'Customer Rating' },
    { value: '24/7', label: 'Support Available' }
  ];

  // Features
  features = [
    {
      icon: '⚡',
      title: 'Quick Application',
      description: 'Get a quote and apply in minutes with our streamlined digital process.',
      image: 'images/high-rising-buildings-toronto-canada-1.png',
      alt: 'Quick digital application process'
    },
    {
      icon: '🛡️',
      title: 'Comprehensive Coverage',
      description: 'Protect your family with flexible term life insurance options from $100K to $5M.',
      image: 'images/Healthcare-and-protection.jpg',
      alt: 'Comprehensive family protection'
    },
    {
      icon: '💰',
      title: 'Affordable Rates',
      description: 'Competitive pricing starting as low as $15/month for healthy applicants.',
      image: 'images/Colllateral-img1.jpg',
      alt: 'Affordable insurance rates'
    },
    {
      icon: '📱',
      title: 'Digital First',
      description: 'Manage your policy, make payments, and file claims all from your smartphone.',
      image: 'images/0-269_about-happy-family-transparent-background.png',
      alt: 'Digital-first insurance management'
    }
  ];

  constructor(
    private router: Router,
    private firebaseInitService: FirebaseInitService,
    private firebaseFormService: FirebaseFormService
  ) { }

  ngAfterViewInit() {
    this.initScrollAnimations();
  }

  ngOnDestroy() {
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
  }

  private initScrollAnimations() {
    // Check if we're in the browser environment
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      // Create intersection observer for scroll animations
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const element = entry.target as HTMLElement;
              const delay = element.getAttribute('data-delay') || '0';

              setTimeout(() => {
                element.classList.add('animate-visible');
              }, parseInt(delay));
            }
          });
        },
        {
          threshold: 0.2,
          rootMargin: '0px 0px -100px 0px'
        }
      );

      // Observe all elements with animation class
      setTimeout(() => {
        const animatedElements = document.querySelectorAll('.feature-animate');
        animatedElements.forEach((element) => {
          this.intersectionObserver.observe(element);
        });
      }, 100);
    }
  }

  // Navigation methods
  getStarted() {
    this.router.navigate(['/apply']);
  }

  testFirebaseConnection() {
    console.log('🔥 Testing Firebase connection...');

    // Test Firebase authentication
    this.firebaseInitService.verifyDatabaseStructure().then(result => {
      if (result) {
        console.log('✅ Firebase connection successful!');
        alert('Firebase connection successful! Check console for details.');
      } else {
        console.log('❌ Firebase connection failed!');
        alert('Firebase connection failed! Check console for details.');
      }
    }).catch(error => {
      console.error('❌ Firebase connection error:', error);
      alert('Firebase connection error! Check console for details.');
    });
  }

  viewLatestContract() {
    console.log('🔍 Attempting to view latest contract...');

    // Check if user is authenticated first
    this.firebaseFormService.isAuthenticated().subscribe({
      next: (isAuth) => {
        if (!isAuth) {
          console.log('❌ User not authenticated');
          alert('Please log in first to view your contracts.');
          this.router.navigate(['/auth/login']);
          return;
        }

        console.log('✅ User authenticated, checking for contracts...');

        // First, let's check what contracts exist for this user
        this.firebaseFormService.getUserContracts().subscribe({
          next: (contracts) => {
            console.log('📄 User contracts found:', contracts);
            console.log('📊 Number of contracts:', contracts.length);

            if (contracts.length > 0) {
              const latestContract = contracts[0]; // Should be sorted by date desc
              console.log('✅ Latest contract:', latestContract);
              console.log('🆔 Latest contract ID:', latestContract.id);

              // Navigate to contract preview with the specific contract ID
              this.router.navigate(['/contract-preview'], {
                queryParams: { contractId: latestContract.id }
              });
            } else {
              console.log('❌ No contracts found for user');
              alert('No contracts found. Please complete an application first.');
              this.router.navigate(['/apply']);
            }
          },
          error: (error) => {
            console.error('❌ Error getting user contracts:', error);
            alert('Error loading contracts. Please try again.');
          }
        });
      },
      error: (error) => {
        console.error('❌ Error checking authentication:', error);
        alert('Authentication error. Please try logging in.');
        this.router.navigate(['/auth/login']);
      }
    });
  }

  // Development method to initialize Firebase database
  async initializeFirebaseDatabase() {
    try {
      await this.firebaseInitService.initializeDatabase();
      alert('Firebase database initialized successfully!');
    } catch (error) {
      console.error('Error initializing database:', error);
      alert('Error initializing database. Check console for details.');
    }
  }

  getQuote() {
    this.router.navigate(['/apply']);
  }

  learnMore() {
    // Scroll to features section
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // FAQ toggle
  toggleFaq(index: number) {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }

  // Scroll to section
  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }


}
