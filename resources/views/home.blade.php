<x-layout>
    <canvas id="squares" role="img" aria-label="Squares spelling Chris Sutton"
            class="block w-full" style="height: clamp(200px, min(48vw, 52vh), 560px)"></canvas>

    <div class="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-16 gap-y-8 px-5 py-8 sm:px-8">
        <div class="max-w-2xl">
            <h1 class="text-4xl font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight">
                I build web apps and keep&nbsp;them&nbsp;tidy.
            </h1>
            <p class="mt-4 text-lg leading-relaxed text-indigo-pale">
                I'm Chris Sutton, a lead web developer in Taunton, Somerset. I split my time between
                hands-on architecture work and leading a team, mostly in PHP and Laravel.
            </p>
        </div>
        <button id="squares-toggle" type="button" hidden
                class="min-h-14 bg-coral px-7 pt-1 text-lg font-semibold text-indigo-deep hover:bg-coral-pale">Make a mess</button>
    </div>

    @push('scripts')
        <script src="/squares.js"></script>
    @endpush
</x-layout>
