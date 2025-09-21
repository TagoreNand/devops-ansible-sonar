import { render, screen } from '@testing-library/react';
import App from './App';

describe('App Component', () => {
  test('renders header with correct title', () => {
    render(<App />);
    const headerElement = screen.getByText(/Deployable 3‑Tier Demo/i);
    expect(headerElement).toBeInTheDocument();
  });

  test('renders subtitle with technology stack info', () => {
    render(<App />);
    const subtitleElement = screen.getByText(/Frontend: React | API: Express | DB: MongoDB/i);
    expect(subtitleElement).toBeInTheDocument();
  });

  test('renders live status section', () => {
    render(<App />);
    const statusSection = screen.getByText(/Live Status/i);
    expect(statusSection).toBeInTheDocument();
  });

  test('shows CI status as Green', () => {
    render(<App />);
    const ciStatus = screen.getByText(/Green/i);
    expect(ciStatus).toBeInTheDocument();
  });

  test('shows Quality Gate as Passed', () => {
    render(<App />);
    const qualityGate = screen.getByText(/Passed/i);
    expect(qualityGate).toBeInTheDocument();
  });

  test('renders actions section with buttons', () => {
    render(<App />);
    const actionsSection = screen.getByText(/Actions/i);
    expect(actionsSection).toBeInTheDocument();
  });

  test('renders Run Smoke Tests button', () => {
    render(<App />);
    const smokeTestButton = screen.getByText(/Run Smoke Tests/i);
    expect(smokeTestButton).toBeInTheDocument();
    expect(smokeTestButton.tagName).toBe('BUTTON');
  });

  test('renders View SBOM button', () => {
    render(<App />);
    const sbomButton = screen.getByText(/View SBOM/i);
    expect(sbomButton).toBeInTheDocument();
    expect(sbomButton.tagName).toBe('BUTTON');
  });

  test('renders footer with demo text', () => {
    render(<App />);
    const footerElement = screen.getByText(/Demo scaffold/i);
    expect(footerElement).toBeInTheDocument();
  });

  test('has correct CSS classes applied', () => {
    render(<App />);
    const appElement = screen.getByText(/Deployable 3‑Tier Demo/i).closest('.app');
    expect(appElement).toBeInTheDocument();
  });

  test('buttons have correct CSS classes', () => {
    render(<App />);
    const smokeTestButton = screen.getByText(/Run Smoke Tests/i);
    const sbomButton = screen.getByText(/View SBOM/i);
    
    expect(smokeTestButton).toHaveClass('btn');
    expect(sbomButton).toHaveClass('btn', 'outline');
  });

  test('card grid contains status and actions cards', () => {
    render(<App />);
    const statusCard = screen.getByText(/Live Status/i).closest('.card');
    const actionsCard = screen.getByText(/Actions/i).closest('.card');
    
    expect(statusCard).toBeInTheDocument();
    expect(actionsCard).toBeInTheDocument();
  });

  test('component structure is correct', () => {
    const { container } = render(<App />);
    const app = container.querySelector('.app');
    const header = container.querySelector('.hero');
    const cardGrid = container.querySelector('.card-grid');
    const footer = container.querySelector('.footer');
    
    expect(app).toBeInTheDocument();
    expect(header).toBeInTheDocument();
    expect(cardGrid).toBeInTheDocument();
    expect(footer).toBeInTheDocument();
  });
});
