import { Component, type ReactNode } from 'react';

export default class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="mx-auto max-w-lg px-5 py-20" role="alert"><h1 className="text-2xl font-bold">We couldn’t open this screen.</h1><p className="mt-4 leading-7 text-stone-600">Check your connection and reload. Reloading does not clear your saved data. If you were editing, check your last changes after reopening.</p><button className="mt-6 min-h-12 rounded-xl bg-stone-900 px-5 font-semibold text-white" onClick={()=>window.location.reload()}>Reload RelianceHQ</button><p className="mt-5 text-sm"><a className="underline" href="mailto:rhq@pm.me">Contact support</a> if this keeps happening.</p></main>;
  }
}
