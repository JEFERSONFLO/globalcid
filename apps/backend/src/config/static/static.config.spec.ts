import { setupStaticAssets } from './static.config';

describe('setupStaticAssets', () => {
  it('allows uploaded Files assets to be embedded cross-origin', () => {
    const useStaticAssets = jest.fn();
    const app = { useStaticAssets } as any;
    const setHeader = jest.fn();

    setupStaticAssets(app);

    const filesRegistration = useStaticAssets.mock.calls.find(
      ([, options]) => options?.prefix === '/uploads/Files',
    );

    expect(filesRegistration).toBeDefined();
    const options = filesRegistration[1];
    options.setHeaders({ setHeader });

    expect(setHeader).toHaveBeenCalledWith(
      'Cross-Origin-Resource-Policy',
      'cross-origin',
    );
  });
});
