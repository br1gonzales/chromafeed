import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';

describe('ChromaFeed App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('likes, saves, and comments on a feed post', async () => {
    const user = userEvent.setup();
    render(<App />);

    const likeBtn = screen.getByRole('button', { name: /Like post by mira\.frames/i });
    await user.click(likeBtn);
    expect(screen.getByText('343 likes')).toBeInTheDocument();

    const commentInput = screen.getByLabelText(/Add a comment on mira\.frames's post/i);
    await user.type(commentInput, 'Awesome sunset lighting!');
    const form = commentInput.closest('form')!;
    await user.click(within(form).getByRole('button', { name: 'Post' }));

    expect(screen.getByText('Awesome sunset lighting!')).toBeInTheDocument();
  });

  it('opens and closes a story viewer and filters Explore by hashtag', async () => {
    const user = userEvent.setup();
    render(<App />);

    const storiesTray = screen.getByRole('region', { name: 'Stories' });
    await user.click(within(storiesTray).getByRole('button', { name: /mira\.frames/i }));
    const dialog = screen.getByRole('dialog', { name: /mira\.frames story viewer/i });
    expect(within(dialog).getByText(/Golden hour gradient/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Next story/i }));
    expect(within(dialog).getByText(/Morning courtyard shadows/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Close story/i }));

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' });
    await user.click(within(mainNav).getByRole('button', { name: 'Explore' }));
    await user.click(screen.getByRole('button', { name: '#generative' }));
    expect(
      screen.getByRole('button', { name: /Built a perspective grid composition/i }),
    ).toBeInTheDocument();
  });

  it('creates and publishes a new post from the HTML5 Canvas Photo Studio', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Create Post/i }));
    const studio = screen.getByRole('dialog', { name: /Create Post — HTML5 Canvas Photo Studio/i });

    await user.click(within(studio).getByRole('button', { name: 'Clarendon' }));
    await user.click(within(studio).getByRole('button', { name: /Crop/i }));
    await user.click(within(studio).getByRole('button', { name: '4:5' }));

    const captionInput = within(studio).getByLabelText(/Caption/i);
    await user.type(captionInput, 'Custom graded shot from Canvas Studio');

    await user.click(within(studio).getByRole('button', { name: /Publish to Feed/i }));
    expect(
      screen.getByText(/Custom graded shot from Canvas Studio/i),
    ).toBeInTheDocument();
  });
});
