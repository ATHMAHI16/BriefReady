import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('BriefReady App', () => {
  it('analyzes a pasted request, displays original wording, and supports editing brief and checklist', () => {
    render(<App />);

    const textarea = screen.getByLabelText(/Paste Client Project Request/i);
    fireEvent.change(textarea, { target: { value: 'Build a modern website quickly' } });

    const analyzeBtn = screen.getByRole('button', { name: /Analyze Request/i });
    fireEvent.click(analyzeBtn);

    // Original Request & Audit should appear
    expect(screen.getByText('Original Request')).toBeInTheDocument();
    expect(screen.getByText('Requirement Audit')).toBeInTheDocument();

    // Draft Brief tab should show To be confirmed badges
    expect(screen.getAllByText('To be confirmed').length).toBeGreaterThan(0);

    // Edit a TBC field ("Fill in")
    const fillInButtons = screen.getAllByRole('button', { name: /Edit /i });
    fireEvent.click(fillInButtons[1]);
    const input = screen.getByPlaceholderText(/Enter confirmed detail/i);
    fireEvent.change(input, { target: { value: '5 pages (Home, About, Services, Blog, Contact)' } });
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(screen.getByText('5 pages (Home, About, Services, Blog, Contact)')).toBeInTheDocument();

    const tabNav = screen.getByRole('navigation', { name: /Brief workspace tabs/i });

    // Switch to Checklist tab and add an item
    fireEvent.click(within(tabNav).getByRole('button', { name: /Checklist/i }));
    const checklistInput = screen.getByPlaceholderText(/Add a deliverable or verification item/i);
    fireEvent.change(checklistInput, { target: { value: 'Deploy to Vercel production' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));
    expect(screen.getByText('Deploy to Vercel production')).toBeInTheDocument();

    // Switch to Client Questions tab
    fireEvent.click(within(tabNav).getByRole('button', { name: /Questions/i }));
    expect(screen.getByText(/Prioritised Questions for Client/i)).toBeInTheDocument();

    // Switch to Export tab
    fireEvent.click(within(tabNav).getByRole('button', { name: /Export/i }));
    expect(screen.getByText(/Export & Markdown Preview/i)).toBeInTheDocument();

    // Open History drawer and close with Escape key
    fireEvent.click(screen.getByRole('button', { name: /History/i }));
    expect(screen.getByRole('dialog', { name: /Saved brief history/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Saved brief history/i })).not.toBeInTheDocument();
  });
});
