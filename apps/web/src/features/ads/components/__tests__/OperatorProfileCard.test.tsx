import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { OPERATOR_PROFILE } from '@/config/operator-profile';

import { OperatorProfileCard } from '../OperatorProfileCard';

describe('OperatorProfileCard', () => {
  it('サイト横断で使える運営者情報と詳細導線を表示する', () => {
    render(<OperatorProfileCard />);

    expect(screen.getByText('運営者')).toBeInTheDocument();
    expect(screen.getByText(OPERATOR_PROFILE.name)).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: OPERATOR_PROFILE.avatarAlt })
    ).toBeInTheDocument();
    expect(screen.getByText(OPERATOR_PROFILE.role)).toBeInTheDocument();
    // 2026-12-02 オーナー決定: 経歴の肩書きと体験記への導線は出さない
    expect(screen.queryByText(/県庁/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '体験記を読む' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: '運営者について' })
    ).toHaveAttribute('href', OPERATOR_PROFILE.links.about);
  });
});
