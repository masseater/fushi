mod builder;
mod export_preset;
mod failure;
mod keep_library;
mod read_baselines;

pub use builder::run;
pub use failure::{Answer, Failure};

#[global_allocator]
static ALLOCATOR: mimalloc::MiMalloc = mimalloc::MiMalloc;
