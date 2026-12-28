import { Component, type ReactNode } from 'react';
import { MESSAGES } from '../i18n';
import { app } from '@/app/state';
import { Failure } from './Messages';

/** Shows the reload screen instead of an empty page if the interface itself breaks. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  render() {
    if (!this.state.broken) return this.props.children;
    const { status } = MESSAGES[app.get().settings.lang];
    return <Failure text={status.error} reload={status.reload} />;
  }
}
